'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { XMarkIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { SpringSheet } from '@/app/ui/motion/primitives';

declare global {
  interface Window {
    PaystackPop: any;
  }
}

interface SubscriptionExpiryModalProps {
  subscriptionStatus: string | null;
  subscriptionExpiresAt: string | null;
  userEmail?: string;
  userId?: string;
}

const MONTHLY_AMOUNT_NAIRA = 3000;

export default function SubscriptionExpiryModal({
  subscriptionStatus,
  subscriptionExpiresAt,
  userEmail,
  userId,
}: SubscriptionExpiryModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Check if subscription is expired or inactive
    const isExpired = subscriptionStatus === 'inactive' || subscriptionStatus === 'past_due';
    const expiresAt = subscriptionExpiresAt ? new Date(subscriptionExpiresAt) : null;
    const hasExpired = expiresAt && expiresAt.getTime() < Date.now();

    // Check if user has dismissed the modal in this session
    const dismissed = sessionStorage.getItem('subscription-modal-dismissed');

    if ((isExpired || hasExpired) && !dismissed && !isDismissed) {
      setIsOpen(true);
    }
  }, [subscriptionStatus, subscriptionExpiresAt, isDismissed]);

  const handleDismiss = () => {
    setIsOpen(false);
    setIsDismissed(true);
    // Store dismissal in session storage (will reset on browser close)
    sessionStorage.setItem('subscription-modal-dismissed', 'true');
  };

  const handlePayNow = async () => {
    if (!userEmail || !userId) {
      setError('User information is missing. Please refresh and try again.');
      return;
    }

    setError(null);
    setIsPaying(true);

    // Check if Paystack script is loaded
    if (typeof window === 'undefined' || !window.PaystackPop || typeof window.PaystackPop.setup !== 'function') {
      setError('Payment system is still loading. Please wait a moment and try again.');
      setIsPaying(false);
      return;
    }

    const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
    if (!publicKey) {
      setError('Payment system is not configured. Please contact support.');
      setIsPaying(false);
      return;
    }

    setIsPaying(true);

    const reference = `OVD-SUB-${userId.slice(0, 8)}-${Date.now()}`;

    try {
      const handler = window.PaystackPop.setup({
        key: publicKey,
        email: userEmail,
        amount: MONTHLY_AMOUNT_NAIRA * 100,
        currency: 'NGN',
        ref: reference,
        metadata: {
          vendorId: userId,
          purpose: 'vendor_subscription',
        },
        onClose: () => {
          setIsPaying(false);
        },
        callback: (response: any) => {
          void (async () => {
            try {
              const resp = await fetch('/api/vendor/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reference: response?.reference }),
              });

              const body = await resp.json().catch(() => ({}));
              if (!resp.ok) {
                setError(body?.error || 'Subscription activation failed.');
                setIsPaying(false);
                return;
              }

              setIsPaying(false);
              setIsOpen(false);
              router.refresh();
            } catch (e: any) {
              setError(e?.message || 'Subscription activation failed.');
              setIsPaying(false);
            }
          })();
        },
      });

      if (!handler || typeof handler.openIframe !== 'function') {
        setError('Unable to open payment popup. Please disable popup blockers and try again.');
        setIsPaying(false);
        return;
      }

      handler.openIframe();
    } catch (e: any) {
      setError(e?.message || 'Unable to start payment.');
      setIsPaying(false);
    }
  };

  return (
    <SpringSheet isOpen={isOpen} onClose={handleDismiss} maxWidthClass="max-w-md" closeOnBackdrop={!isPaying}>
      <div
        className="relative w-full bg-white rounded-t-3xl sm:rounded-2xl border border-[#E6E0D4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 rounded-lg p-1 text-[#8A918D] hover:bg-[#FAF8F4] hover:text-[#141917] transition-colors"
          aria-label="Close"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>

        <div className="p-6 md:p-8">
          <div className="flex justify-center mb-4">
            <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
              <ExclamationTriangleIcon className="h-7 w-7 text-red-600" />
            </div>
          </div>

          <h2 className="text-xl font-bold text-[#141917] text-center mb-2">
            Subscription Expired
          </h2>

          <p className="text-sm text-[#5C6460] text-center mb-6">
            Your subscription has expired. Renew to restore storefront visibility and order intake.
          </p>

          <div className="bg-[#FAF8F4] border border-[#E6E0D4] rounded-xl p-4 mb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#141917] mb-2">
              Without an active subscription
            </p>
            <ul className="space-y-1.5 text-sm text-[#5C6460]">
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✕</span>
                <span>Your store is no longer visible to customers</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✕</span>
                <span>You cannot receive new orders</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">✕</span>
                <span>Limited access to dashboard features</span>
              </li>
            </ul>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <button
              onClick={handlePayNow}
              disabled={isPaying}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E6B47] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#094D33] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isPaying ? 'Processing...' : `Pay ₦${MONTHLY_AMOUNT_NAIRA.toLocaleString()} Now`}
            </button>
            <button
              onClick={handleDismiss}
              disabled={isPaying}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#F3EFE6] px-6 py-3 text-sm font-medium text-[#141917] transition-colors hover:bg-[#EAE3D5] active:scale-[0.98] disabled:opacity-60"
            >
              Remind Me Later
            </button>
          </div>

          <p className="text-xs text-[#5C6460] text-center mt-4">
            Need help? Contact support at{' '}
            <a href="mailto:support@vendle.ng" className="text-[#0E6B47] font-medium hover:underline">
              support@vendle.ng
            </a>
          </p>
        </div>
      </div>
    </SpringSheet>
  );
}
