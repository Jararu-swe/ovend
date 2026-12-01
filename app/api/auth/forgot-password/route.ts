import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { z } from 'zod';
import { sql } from '@/app/lib/db';
import { sendEmail } from '@/app/lib/notifications';
import { checkRateLimit, getClientIp, rateLimitResponse } from '@/app/lib/rate-limit';

const RequestSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

const GENERIC_SUCCESS_RESPONSE = {
  success: true,
  message:
    "If an account exists with that email, we've sent password reset instructions.",
};

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`forgot-pwd-ip:${ip}`, 5, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.resetInSeconds);
    }

    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 },
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const emailLimit = checkRateLimit(`forgot-pwd-email:${email}`, 3, 15 * 60 * 1000);
    if (!emailLimit.allowed) {
      return rateLimitResponse(emailLimit.resetInSeconds);
    }

    await sql.unsafe(`
      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash VARCHAR(64) NOT NULL UNIQUE,
        expires_at TIMESTAMPTZ NOT NULL,
        used_at TIMESTAMPTZ DEFAULT NULL,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const [user] = await sql<{
      id: string;
      name: string;
      email: string;
      account_status: string;
    }[]>`
      SELECT id, name, email, COALESCE(account_status, 'active') AS account_status
      FROM users
      WHERE LOWER(email) = ${email}
      LIMIT 1
    `;

    if (user && user.account_status !== 'deleted') {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto
        .createHash('sha256')
        .update(rawToken)
        .digest('hex');

      await sql.begin(async (tx) => {
        await tx`
          DELETE FROM password_reset_tokens
          WHERE user_id = ${user.id} AND used_at IS NULL
        `;
        await tx`
          INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
          VALUES (${user.id}, ${tokenHash}, NOW() + INTERVAL '1 hour')
        `;
      });

      const baseUrl =
        process.env.NEXT_PUBLIC_BASE_URL ||
        req.nextUrl.origin ||
        'https://vendle.com.ng';
      const resetUrl = `${baseUrl.replace(/\/$/, '')}/reset-password?token=${rawToken}`;

      await sendEmail(
        user.email,
        'Reset your Vendle password',
        `Hi ${user.name || 'there'},\n\nWe received a request to reset your Vendle password. Open the link below to choose a new password (valid for 1 hour):\n\n${resetUrl}\n\nIf you didn't request this, you can safely ignore this email.`,
        `
          <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
            <h2 style="margin-bottom: 12px;">Reset your password</h2>
            <p>Hi ${user.name || 'there'},</p>
            <p>We received a request to reset your Vendle password. Click the button below to choose a new password. This link expires in 1 hour.</p>
            <p style="margin: 24px 0;">
              <a href="${resetUrl}" style="display: inline-block; background: #10b981; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 10px; font-weight: 600;">Reset Password</a>
            </p>
            <p style="font-size: 12px; color: #64748b;">If you didn't request this, you can safely ignore this email.</p>
          </div>
        `,
      );
    }

    return NextResponse.json(GENERIC_SUCCESS_RESPONSE, { status: 200 });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Unable to process request. Please try again.' },
      { status: 500 },
    );
  }
}
