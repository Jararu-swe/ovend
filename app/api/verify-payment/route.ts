import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymentDetails } from '@/app/lib/paystack';

export async function POST(req: NextRequest) {
  try {
    const { reference } = await req.json();

    if (!reference || typeof reference !== 'string' || !/^[a-zA-Z0-9._-]{3,128}$/.test(reference)) {
      return NextResponse.json(
        { error: 'Valid payment reference is required' },
        { status: 400 }
      );
    }

    const details = await verifyPaymentDetails(reference);

    if (details.ok) {
      return NextResponse.json({
        success: true,
        verified: true,
        amount: details.amount,
        currency: details.currency,
      });
    } else {
      return NextResponse.json(
        { error: details.error || 'Payment verification failed' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
