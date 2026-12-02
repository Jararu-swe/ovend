'use client';

import React, { useId } from 'react';
import { motion } from 'framer-motion';
import {
  TambariSeal,
  ArewaKnot,
  CowrieStamp,
  DiamondLatticeTile,
  AdireRhythm,
  BogolanStrip,
} from './registry';

export type TambariBackdropVariant = 'dashboard' | 'hero' | 'editorial' | 'auth-indigo' | 'kraft-seal';

interface TambariBackdropProps {
  variant?: TambariBackdropVariant;
  className?: string;
  /** Optional array of custom SVG URLs (e.g., '/patterns/tambari/my-motif.svg') */
  customSvgUrl?: string;
  /** Gentle entrance stroke-draw on focal emblem (hero/auth only) */
  animateSeal?: boolean;
}

/**
 * Lightweight, disciplined Tambari background surface layer.
 * Uses SVG <pattern> repeating grids + sparse focal crests so text contrast
 * and GPU performance remain crisp across every page.
 */
export function TambariBackdrop({
  variant = 'dashboard',
  className = '',
  customSvgUrl,
  animateSeal = false,
}: TambariBackdropProps) {
  const patternId = useId();

  // Optional custom SVG mask tile dropped into /public/patterns/tambari/
  if (customSvgUrl) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      >
        <div
          className="h-full w-full bg-current opacity-[0.045]"
          style={{
            maskImage: `url(${customSvgUrl})`,
            WebkitMaskImage: `url(${customSvgUrl})`,
            maskRepeat: 'repeat',
            WebkitMaskRepeat: 'repeat',
            maskSize: '96px 96px',
            WebkitMaskSize: '96px 96px',
          }}
        />
      </div>
    );
  }

  if (variant === 'auth-indigo') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#183153] text-[#FAF8F4] ${className}`}
      >
        {/* Subtle repeating Adire chevron & cowrie grid */}
        <svg className="h-full w-full opacity-[0.09]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={patternId} width="120" height="160" patternUnits="userSpaceOnUse">
              {/* Cowrie oval */}
              <ellipse cx="32" cy="40" rx="11" ry="17" stroke="currentColor" strokeWidth="2.2" fill="none" />
              <path d="M32 26 L30 35 L34 41 L30 47 L32 54" stroke="currentColor" strokeWidth="2" fill="none" />
              {/* Triple ledger bars */}
              <line x1="72" y1="28" x2="104" y2="28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="72" y1="38" x2="104" y2="38" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="72" y1="48" x2="104" y2="48" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              {/* Stacked chevrons */}
              <path d="M72 96 L88 80 L104 96 M72 110 L88 94 L104 110 M72 124 L88 108 L104 124" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              {/* Diamond accent */}
              <path d="M32 104 L46 118 L32 132 L18 118 Z" stroke="currentColor" strokeWidth="2" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
        {/* Focal Dagin Arewa & Tambari crest with optional gentle entry */}
        <motion.div
          initial={animateSeal ? { opacity: 0, scale: 0.96 } : false}
          animate={{ opacity: 0.14, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute -bottom-16 -right-16 h-80 w-80 text-[#FAF8F4]"
        >
          <ArewaKnot className="h-full w-full" accentClassName="opacity-25" />
        </motion.div>
      </div>
    );
  }

  if (variant === 'hero') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden text-[#141917] ${className}`}
      >
        {/* Architectural Tambari + diamond lattice background grid */}
        <svg
          className="h-full w-full opacity-[0.045]"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            maskImage: 'radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)',
          }}
        >
          <defs>
            <pattern id={patternId} width="144" height="144" patternUnits="userSpaceOnUse">
              {/* Mini Tambari drum */}
              <path d="M24 24 H56 L45 40 L56 56 H24 L35 40 Z" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
              <line x1="40" y1="24" x2="40" y2="56" stroke="currentColor" strokeWidth="1.2" />
              {/* Lattice diamond */}
              <path d="M108 20 L128 40 L108 60 L88 40 Z" stroke="currentColor" strokeWidth="1.8" fill="none" />
              <circle cx="108" cy="40" r="2.5" fill="currentColor" />
              {/* Chevron cadence */}
              <path d="M24 104 L40 88 L56 104 M24 116 L40 100 L56 116" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              {/* Cowrie outline */}
              <ellipse cx="108" cy="106" rx="12" ry="18" stroke="currentColor" strokeWidth="1.8" fill="none" />
              <path d="M108 94 L106 102 L110 106 L106 112 L108 118" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>

        {/* Balanced focal edge motifs (crisp, non-scrolling, understated) */}
        <motion.div
          initial={animateSeal ? { opacity: 0, scale: 0.94 } : false}
          animate={{ opacity: 0.08, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="absolute -top-10 -right-10 h-72 w-72 text-[#0E6B47] hidden md:block"
        >
          <ArewaKnot className="h-full w-full" accentClassName="opacity-20" />
        </motion.div>

        <div className="absolute -bottom-12 -left-10 h-64 w-64 text-[#183153] opacity-[0.06] hidden md:block">
          <TambariSeal className="h-full w-full" />
        </div>

        {/* Left vertical Bogolan hairline border accent */}
        <div className="absolute inset-y-0 left-3 hidden xl:flex items-center opacity-[0.07] text-[#141917]">
          <BogolanStrip className="h-[72%] w-6" />
        </div>
      </div>
    );
  }

  if (variant === 'kraft-seal') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden text-[#141917] ${className}`}
      >
        <div className="absolute right-6 top-1/2 -translate-y-1/2 h-40 w-40 opacity-[0.055] text-[#0E6B47]">
          <TambariSeal className="h-full w-full" />
        </div>
        <div className="absolute right-44 top-6 h-24 w-24 opacity-[0.04] hidden lg:block">
          <DiamondLatticeTile className="h-full w-full" />
        </div>
      </div>
    );
  }

  if (variant === 'editorial') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden text-[#141917] ${className}`}
      >
        <div className="absolute right-0 top-0 bottom-0 w-10 opacity-[0.05] hidden lg:block">
          <AdireRhythm className="h-full w-full" />
        </div>
        <div className="absolute left-6 bottom-6 h-28 w-28 opacity-[0.04]">
          <CowrieStamp className="h-full w-full" />
        </div>
      </div>
    );
  }

  // Default: 'dashboard' — whisper-quiet 2.5% Tambari surface weave
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 overflow-hidden text-[#141917] z-0 ${className}`}
    >
      <svg
        className="h-full w-full opacity-[0.025]"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          maskImage: 'linear-gradient(135deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.85) 100%)',
          WebkitMaskImage: 'linear-gradient(135deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.85) 100%)',
        }}
      >
        <defs>
          <pattern id={patternId} width="160" height="160" patternUnits="userSpaceOnUse">
            <path d="M24 24 H56 L45 40 L56 56 H24 L35 40 Z" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
            <line x1="40" y1="24" x2="40" y2="56" stroke="currentColor" strokeWidth="1.2" />
            <path d="M120 92 L140 112 L120 132 L100 112 Z" stroke="currentColor" strokeWidth="1.6" fill="none" />
            <circle cx="120" cy="112" r="2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
      <div className="absolute -bottom-24 -right-24 h-96 w-96 opacity-[0.035] text-[#0E6B47]">
        <TambariSeal className="h-full w-full" />
      </div>
    </div>
  );
}
