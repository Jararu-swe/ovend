import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { auth } from '@/auth';
import { isAdminUser } from '@/app/lib/kyc-admin';
import { processSubscriptionLifecycle } from '@/app/lib/subscriptions';

function hasValidCronSecret(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return false;

  const authHeader = request.headers.get('authorization') || '';
  const expected = `Bearer ${cronSecret}`;
  const authBuf = Buffer.from(authHeader, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');

  if (authBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(authBuf, expectedBuf);
}

export async function GET(request: NextRequest) {
  try {
    const isCron = hasValidCronSecret(request);

    if (!isCron) {
      const session = await auth();
      const admin = session?.user?.id ? await isAdminUser(session.user.id) : false;
      if (!admin) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    const summary = await processSubscriptionLifecycle();
    return NextResponse.json({
      success: true,
      ...summary,
      processedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Subscription cron error:', error);
    return NextResponse.json(
      { error: error?.message || 'Cron execution failed' },
      { status: 500 },
    );
  }
}
