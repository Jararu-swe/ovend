import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error:
        'Free trials are no longer offered. Start free on the Starter plan or upgrade directly to Pro or Business.',
    },
    { status: 410 },
  );
}
