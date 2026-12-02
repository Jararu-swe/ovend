'use client';

import { SubscriptionPlan, SubscriptionStatus, SubscriptionTier } from '@/app/lib/definitions';
import FeatureList from './feature-list';
import { formatPrice } from '@/app/lib/subscription-utils';

interface TierCardProps {
  plan: SubscriptionPlan;
  isCurrent: boolean;
  currentTier: SubscriptionTier;
  currentStatus?: SubscriptionStatus;
  canStartTrial: boolean;
  onUpgrade: (tier: SubscriptionTier) => void;
  onStartTrial: (tier: SubscriptionTier) => void;
}

export default function TierCard({
  plan,
  isCurrent,
  currentTier,
  currentStatus,
  canStartTrial,
  onUpgrade,
  onStartTrial,
}: TierCardProps) {
  const tierRank = {
    starter: 0,
    pro: 1,
    business: 2,
  };

  const isHigherTier = tierRank[plan.tier] > tierRank[currentTier];

  const getPricingDisplay = () => {
    if (plan.price_kobo === 0) {
      return 'Free';
    }
    return `${formatPrice(plan.price_kobo)}/month`;
  };

  const getActionButton = () => {
    if (isCurrent) {
      // Allow renewing/activating paid plans when status is trial, past_due, cancelled, or inactive
      if (plan.price_kobo > 0 && currentStatus && currentStatus !== 'active') {
        return (
          <button
            type="button"
            onClick={() => onUpgrade(plan.tier)}
            className="w-full py-3 px-4 bg-[#0E6B47] hover:bg-[#094D33] text-white font-semibold rounded-xl transition-colors active:scale-[0.98]"
            aria-label={`Pay now to activate ${plan.name} plan`}
          >
            {currentStatus === 'past_due' ? 'Pay Now to Restore' : 'Pay & Activate Plan'}
          </button>
        );
      }

      return (
        <button
          type="button"
          disabled
          className="w-full py-3 px-4 bg-[#F3EFE6] text-[#5C6460] font-medium rounded-xl cursor-not-allowed"
          aria-label="Current plan"
        >
          Current Plan
        </button>
      );
    }

    if (isHigherTier) {
      return (
        <button
          type="button"
          onClick={() => onUpgrade(plan.tier)}
          className="w-full py-3 px-4 bg-[#0E6B47] hover:bg-[#094D33] text-white font-semibold rounded-xl transition-colors active:scale-[0.98]"
          aria-label={`Upgrade to ${plan.name} tier for ${getPricingDisplay()}`}
        >
          Upgrade
        </button>
      );
    }

    // No downgrade option - users can only upgrade
    return null;
  };

  return (
    <article
      className={`
        relative rounded-2xl p-6 flex flex-col
        ${
          isCurrent
            ? 'border-2 border-[#0E6B47] shadow-sm'
            : 'border border-[#E6E0D4] hover:border-[#0E6B47]/50 transition-colors'
        }
        bg-white
      `}
    >
      {/* Current Plan Badge */}
      {isCurrent && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-600 text-white">
            Current Plan
          </span>
        </div>
      )}

      {/* Tier Name */}
      <h3 className="text-2xl font-bold text-slate-900 mb-2">{plan.name}</h3>

      {/* Pricing */}
      <div className="mb-6">
        <p className="text-3xl font-bold text-slate-900">
          {getPricingDisplay()}
        </p>
      </div>

      {/* Product Limit */}
      <div className="mb-4 pb-4 border-b border-slate-200">
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">
            {plan.product_limit === 1000 ? '1,000' : plan.product_limit}
          </span>{' '}
          products
        </p>
        <p className="text-sm text-slate-600 mt-1">
          <span className="font-semibold text-slate-900">
            {plan.transaction_fee_percentage}%
          </span>{' '}
          transaction fee
        </p>
      </div>

      {/* Feature List */}
      <div className="flex-grow mb-6">
        <FeatureList plan={plan} currentTier={currentTier} />
      </div>

      {/* Action Button */}
      <div className="mt-auto">{getActionButton()}</div>
    </article>
  );
}
