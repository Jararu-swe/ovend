'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/app/ui/auth-shell';
import {
  AtSymbolIcon,
  ArrowRightIcon,
  ExclamationCircleIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmittedMessage(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to send reset link.');
      } else {
        setSubmittedMessage(
          data.message ||
            "If an account exists with that email, we've sent password reset instructions.",
        );
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Account recovery, handled cleanly."
      subtitle="Request a secure password reset link and get straight back to managing your storefront."
    >
      <div className="rounded-2xl border border-[#E6E0D4] bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-[#141917]">Forgot password?</h1>
        <p className="mt-1 text-sm text-[#5C6460]">
          Enter your email and we&apos;ll send you a reset link.
        </p>

        {submittedMessage ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl bg-[#E7F3ED] p-3.5 text-sm text-[#094D33]">
              <CheckCircleIcon className="h-5 w-5 shrink-0 text-[#0E6B47] mt-0.5" />
              <span>{submittedMessage}</span>
            </div>
            <Link
              href="/login"
              className="block text-center text-sm font-semibold text-[#0E6B47] hover:text-[#094D33]"
            >
              Return to sign in
            </Link>
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#141917] mb-1"
              >
                Email address
              </label>
              <div className="relative">
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="peer w-full rounded-xl border border-[#E6E0D4] py-2.5 pl-10 pr-3 text-sm text-[#141917] outline-none placeholder:text-[#8A918D] focus:border-[#0E6B47] focus:ring-2 focus:ring-[#0E6B47]/15"
                />
                <AtSymbolIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A918D] peer-focus:text-[#0E6B47]" />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-600">
                <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0E6B47] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#094D33] active:scale-[0.98] disabled:opacity-60"
              >
                {isSubmitting ? 'Sending link…' : 'Send reset link'}
                {!isSubmitting && <ArrowRightIcon className="h-4 w-4" />}
              </button>
            </form>
          )}
      </div>

      <p className="mt-5 text-center text-sm text-[#5C6460]">
        Remembered your password?{' '}
        <Link href="/login" className="font-semibold text-[#0E6B47] hover:text-[#094D33]">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
