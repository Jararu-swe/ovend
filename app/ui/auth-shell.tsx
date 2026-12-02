'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import VendleLogo from '@/app/ui/vendle-logo';
import { TambariBackdrop } from '@/app/ui/patterns/tambari-backdrop';
import { ArewaKnot, BogolanStrip } from '@/app/ui/patterns/registry';
import { ACCORDION_EASE } from '@/app/ui/motion/primitives';
import { lusitana } from '@/app/ui/fonts';

export function AuthShell({
  children,
  title = 'Built for Nigerian merchants.',
  subtitle = 'Turn your social audience into an organized digital storefront with Paystack settlements and live order tracking.',
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}) {
  return (
    <div className="relative min-h-screen bg-[#FAF8F4] text-[#141917] lg:grid lg:grid-cols-12">
      {/* Left Heritage Brand Panel (Desktop) */}
      <aside className="relative hidden overflow-hidden bg-[#183153] p-10 text-[#FAF8F4] lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <TambariBackdrop variant="auth-indigo" animateSeal />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span
              className="text-3xl leading-none tracking-tight text-[#FAF8F4]"
              style={{ fontFamily: 'var(--font-pacifico), cursive' }}
            >
              Vendle
            </span>
          </Link>
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-200">
            Nigeria
          </span>
        </div>

        <div className="relative z-10 my-auto max-w-md space-y-6">
          <div className="inline-flex items-center gap-2.5 text-emerald-200">
            <ArewaKnot className="h-5 w-5" accentClassName="opacity-40" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
              Tambari Commerce
            </span>
          </div>
          <h2 className={`${lusitana.className} text-3xl xl:text-4xl font-bold leading-tight text-[#FAF8F4]`}>
            {title}
          </h2>
          <p className="text-sm leading-relaxed text-slate-200/85">
            {subtitle}
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/15 text-xs text-slate-200">
            <div>
              <p className="font-semibold text-white">Paystack Settlements</p>
              <p className="mt-0.5 text-slate-300/80">Direct bank payouts</p>
            </div>
            <div>
              <p className="font-semibold text-white">Starter Plan Free</p>
              <p className="mt-0.5 text-slate-300/80">Upgrade as volume grows</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-300/75">
          <span>&copy; {new Date().getFullYear()} Vendle</span>
          <div className="h-6 w-20 overflow-hidden opacity-30 rotate-90 origin-right">
            <BogolanStrip className="h-full w-full" />
          </div>
        </div>
      </aside>

      {/* Right Form Canvas */}
      <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7">
        <div className="lg:hidden">
          <TambariBackdrop variant="dashboard" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: ACCORDION_EASE }}
          className="relative z-10 w-full max-w-md"
        >
          <div className="mb-7 flex justify-center lg:hidden">
            <Link href="/">
              <VendleLogo />
            </Link>
          </div>
          {children}
        </motion.div>
      </main>
    </div>
  );
}
