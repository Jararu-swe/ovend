import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { sql } from '@/app/lib/db';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/app/lib/rate-limit';

const ResetSchema = z.object({
  token: z.string().min(32, 'Invalid reset token'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit(`reset-pwd:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return rateLimitResponse(rl.resetInSeconds);
    }

    const body = await req.json();
    const parsed = ResetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 },
      );
    }

    const tokenHash = crypto
      .createHash('sha256')
      .update(parsed.data.token.trim())
      .digest('hex');

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);

    const updated = await sql.begin(async (tx) => {
      const [tokenRow] = await tx<{ id: string; user_id: string }[]>`
        SELECT id, user_id
        FROM password_reset_tokens
        WHERE token_hash = ${tokenHash}
          AND used_at IS NULL
          AND expires_at > NOW()
        FOR UPDATE
      `;

      if (!tokenRow) {
        return false;
      }

      await tx`
        UPDATE users
        SET password = ${hashedPassword}
        WHERE id = ${tokenRow.user_id}
      `;

      await tx`
        UPDATE password_reset_tokens
        SET used_at = CURRENT_TIMESTAMP
        WHERE id = ${tokenRow.id}
      `;

      return true;
    });

    if (!updated) {
      return NextResponse.json(
        { error: 'Reset link is invalid or has expired. Please request a new one.' },
        { status: 400 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Password updated successfully. You can now sign in.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'Unable to reset password. Please try again.' },
      { status: 500 },
    );
  }
}
