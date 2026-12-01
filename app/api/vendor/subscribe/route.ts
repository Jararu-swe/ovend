import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { verifyPaymentDetails } from '@/app/lib/paystack';
import { getSubscriptionPlan, recordSubscriptionPayment, getVendorSubscription } from '@/app/lib/subscriptions';
import { SubscriptionTier } from '@/app/lib/definitions';

/**
 * Legacy endpoint kept for compatibility with older clients.
 * Resolves the actual tier & price dynamically from subscription_plans instead of a hardcoded flat amount.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as any)?.role;
    if (!session?.user?.id || role !== 'vendor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { reference, tier: requestedTier } = await req.json();
    if (!reference || typeof reference !== 'string') {
      return NextResponse.json({ error: 'Payment reference is required' }, { status: 400 });
    }

    const details = await verifyPaymentDetails(reference);
    if (!details.ok) {
      return NextResponse.json({ error: details.error }, { status: 400 });
    }

    if (details.currency !== 'NGN') {
      return NextResponse.json({ error: 'Invalid currency' }, { status: 400 });
    }

    const metaVendorId = details.metadata?.vendorId;
    if (metaVendorId && String(metaVendorId) !== session.user.id) {
      return NextResponse.json({ error: 'Vendor mismatch' }, { status: 403 });
    }

    const currentSub = await getVendorSubscription(session.user.id);
    const tierCandidate =
      details.metadata?.tier ||
      requestedTier ||
      (currentSub?.tier && currentSub.tier !== 'starter' ? currentSub.tier : 'pro');

    if (tierCandidate !== 'pro' && tierCandidate !== 'business') {
      return NextResponse.json({ error: 'Invalid subscription tier' }, { status: 400 });
    }

    const plan = await getSubscriptionPlan(tierCandidate as SubscriptionTier);
    if (!plan || details.amount < plan.price_kobo) {
      return NextResponse.json({ error: 'Invalid payment amount for selected plan' }, { status: 400 });
    }

    await recordSubscriptionPayment(
      session.user.id,
      tierCandidate as SubscriptionTier,
      plan.price_kobo,
      details.reference,
      {
        authorizationCode: details.authorization?.reusable
          ? details.authorization.authorization_code
          : undefined,
        authorizationEmail: details.customerEmail,
      },
    );

    const updated = await getVendorSubscription(session.user.id);

    return NextResponse.json({
      success: true,
      subscription_expires_at: updated?.expires_at ?? null,
    });
  } catch (error) {
    console.error('Vendor subscription activation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
