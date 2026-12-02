'use client';

import React from 'react';
import {
  ArewaKnot,
  CowrieStamp,
  TambariSeal,
  DiamondLatticeTile,
  BogolanStrip,
  AdireRhythm,
  SteppedFretTile,
} from './patterns/registry';

export function ArewaSymbol({ className = '' }: { className?: string }) {
  return <ArewaKnot className={className} />;
}

export function CowrieSymbol({ className = '' }: { className?: string }) {
  return <CowrieStamp className={className} />;
}

export function Tambari({ className = '' }: { className?: string }) {
  return <TambariSeal className={className} />;
}

export function MudclothDiamond({ className = '' }: { className?: string }) {
  return <DiamondLatticeTile className={className} />;
}

export function MudclothStar({ className = '' }: { className?: string }) {
  return <ArewaKnot className={className} />;
}

export function HausaStar({ className = '' }: { className?: string }) {
  return <ArewaKnot className={className} />;
}

export function TribalBand({ className = '' }: { className?: string }) {
  return <BogolanStrip className={className} />;
}

export function AdireBand({ className = '' }: { className?: string }) {
  return <AdireRhythm className={className} />;
}

export function MudclothPattern({
  className = '',
  opacity = 0.05,
}: {
  className?: string;
  opacity?: number;
}) {
  const patternId = React.useId();

  return (
    <div
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    >
      <svg className="h-full w-full text-[#141917]" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={patternId} x="0" y="0" width="96" height="96" patternUnits="userSpaceOnUse">
            <path d="M0,24 L24,0 L48,24 L72,0 L96,24" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M48,40 L68,60 L48,80 L28,60 Z" stroke="currentColor" strokeWidth="1.6" fill="none" />
            <circle cx="48" cy="60" r="2.2" fill="currentColor" />
            <circle cx="24" cy="24" r="2" fill="currentColor" />
            <circle cx="72" cy="24" r="2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

export function SteppedFret({ className = '' }: { className?: string }) {
  return <SteppedFretTile className={className} />;
}
