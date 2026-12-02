import Link from 'next/link';
import VendleLogo from '@/app/ui/vendle-logo';
import { TambariBackdrop } from '@/app/ui/patterns/tambari-backdrop';
import { ArewaKnot } from '@/app/ui/patterns/registry';
import { lusitana } from '@/app/ui/fonts';

const plans = [
  {
    name: 'Starter',
    price: 'Free',
    description: 'Launch and take online orders with zero monthly fees.',
    features: [
      'Up to 10 products',
      '5% transaction fee',
      'Standard storefront themes',
      'Email support',
    ],
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '₦1,500/month',
    description: 'Lower transaction fees and room for growing catalogs.',
    features: [
      'Up to 100 products',
      '3% transaction fee',
      'Premium storefront themes',
      'Priority support',
      'Store analytics dashboard',
    ],
    highlighted: true,
  },
  {
    name: 'Business',
    price: '₦3,500/month',
    description: 'Our lowest fee tier for high-volume brands and teams.',
    features: [
      'Up to 1,000 products',
      '2% transaction fee',
      'Exclusive themes',
      '24/7 priority support',
      'Advanced business analytics',
      'Custom domain',
      'Team member accounts',
      'No Vendle branding',
    ],
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <div className="relative min-h-screen bg-[#FAF8F4] text-[#141917] overflow-hidden">
      <TambariBackdrop variant="dashboard" />

      {/* Header */}
      <header className="relative z-10 border-b border-[#E6E0D4] bg-[#FAF8F4]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <VendleLogo />
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-[#5C6460] hover:text-[#0E6B47] transition-colors">
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141917] px-4 py-2 text-xs font-semibold text-[#FAF8F4] transition-colors hover:bg-[#0E6B47]"
            >
              Get started free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="relative z-10 py-16 px-4 text-center">
        <div className="inline-flex items-center gap-2 text-[#0E6B47] mb-3">
          <ArewaKnot className="h-4 w-4" accentClassName="opacity-30" />
          <span className="text-xs font-semibold uppercase tracking-[0.18em]">Transparent Pricing</span>
        </div>
        <h1 className={`${lusitana.className} text-4xl md:text-5xl font-bold text-[#141917] mb-4`}>
          Simple plans that scale with sales
        </h1>
        <p className="text-base md:text-lg text-[#5C6460] max-w-2xl mx-auto">
          Start free on Starter and upgrade anytime when lower transaction fees pay for themselves.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 pb-24">
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border p-8 flex flex-col justify-between transition-colors ${
                plan.highlighted
                  ? 'border-2 border-[#0E6B47] bg-white shadow-sm'
                  : 'border-[#E6E0D4] bg-white'
              }`}
            >
              <div>
                {plan.highlighted && (
                  <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[#E7F3ED] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0E6B47]">
                    Most Popular
                  </div>
                )}

                <h2 className={`${lusitana.className} text-2xl font-bold text-[#141917] mb-2`}>
                  {plan.name}
                </h2>
                <p className="text-sm text-[#5C6460] mb-6">{plan.description}</p>

                <div className="mb-8 pb-6 border-b border-[#E6E0D4]/70">
                  <p className="text-3xl md:text-4xl font-bold tracking-tight text-[#141917] tabular-nums">
                    {plan.price}
                  </p>
                </div>

                <ul className="space-y-3.5 mb-8 text-sm">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <svg
                        className="h-5 w-5 shrink-0 text-[#0E6B47]"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-[#141917]">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/signup"
                className={`w-full py-3.5 px-6 rounded-xl text-sm font-semibold transition-colors active:scale-[0.98] flex items-center justify-center ${
                  plan.highlighted
                    ? 'bg-[#0E6B47] text-white hover:bg-[#094D33]'
                    : 'bg-[#F3EFE6] text-[#141917] hover:bg-[#EAE3D5]'
                }`}
              >
                Get Started
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
