'use client';

import React from 'react';

export interface TambariMotifProps {
  className?: string;
  accentClassName?: string;
}

export type TambariCategory = 'tambari' | 'arewa' | 'cowrie' | 'band' | 'tile';

export interface TambariMotifEntry {
  id: string;
  name: string;
  category: TambariCategory;
  /** Optional static SVG asset path under /public/patterns/tambari/ */
  svgUrl?: string;
  Component: React.ComponentType<TambariMotifProps>;
}

/**
 * Heritage Dagin Arewa Knot — interlaced 4-point star & rounded corner loops
 * (Inspired by traditional Northern Nigerian / Hausa Arewa emblem)
 */
export function ArewaKnot({
  className = '',
  accentClassName = 'opacity-15',
}: TambariMotifProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Interlaced 45-degree lozenge + rounded loop frame */}
      <rect
        x="26"
        y="26"
        width="68"
        height="68"
        rx="20"
        stroke="currentColor"
        strokeWidth="4.5"
      />
      <path
        d="M60 8 C64 26 70 36 84 44 L112 60 L84 76 C70 84 64 94 60 112 C56 94 50 84 36 76 L8 60 L36 44 C50 36 56 26 60 8 Z"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      {/* Central diamond & cardinal points */}
      <polygon
        points="60,42 78,60 60,78 42,60"
        fill="currentColor"
        className={accentClassName}
      />
      <polygon
        points="60,42 78,60 60,78 42,60"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Tambari Ceremonial Drum — structural hourglass percussion seal with tension cords
 */
export function TambariSeal({
  className = '',
  accentClassName = 'opacity-15',
}: TambariMotifProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Hourglass drum body */}
      <path
        d="M24 22 H96 L72 56 V64 L96 98 H24 L48 64 V56 L24 22 Z"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Top and bottom leather collar rims */}
      <line x1="20" y1="30" x2="100" y2="30" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <line x1="20" y1="90" x2="100" y2="90" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      {/* Tension cords */}
      <line x1="36" y1="30" x2="52" y2="56" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="60" y1="30" x2="60" y2="90" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="84" y1="30" x2="68" y2="56" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="52" y1="64" x2="36" y2="90" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="68" y1="64" x2="84" y2="90" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      {/* Waist band + central boss */}
      <rect x="44" y="54" width="32" height="12" rx="4" fill="currentColor" className={accentClassName} />
      <circle cx="60" cy="60" r="4.5" fill="currentColor" />
    </svg>
  );
}

/**
 * Cowrie Block-Print Stamp — carved shell silhouette with serrated spine & notch markings
 */
export function CowrieStamp({ className = '' }: TambariMotifProps) {
  return (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse
        cx="50"
        cy="60"
        rx="32"
        ry="46"
        stroke="currentColor"
        strokeWidth="4.5"
      />
      {/* Serrated vertical spine */}
      <path
        d="M50 20 L46 29 L53 36 L45 45 L54 53 L45 61 L54 69 L45 77 L53 85 L47 93 L50 100"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Flanking notch strokes & dots */}
      <path
        d="M36 42 L26 36 M34 56 L24 60 L34 64 M36 78 L26 84"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M64 42 L74 36 M66 56 L76 60 L66 64 M64 78 L74 84"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23" cy="60" r="2.2" fill="currentColor" />
      <circle cx="77" cy="60" r="2.2" fill="currentColor" />
    </svg>
  );
}

/**
 * Bogolan Strip-Weave Vertical Band — stepped edge rails, diamond chain & dotted crosses
 */
export function BogolanStrip({ className = '' }: TambariMotifProps) {
  return (
    <svg
      viewBox="0 0 80 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Stepped outer comb edges */}
      <path
        d="M6 0 V240 M74 0 V240"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      {[12, 32, 52, 72, 92, 112, 132, 152, 172, 192, 212, 232].map((y) => (
        <g key={y} stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="6" y1={y} x2="12" y2={y} />
          <line x1="68" y1={y} x2="74" y2={y} />
        </g>
      ))}
      {/* Continuous double rails */}
      <line x1="22" y1="0" x2="22" y2="240" stroke="currentColor" strokeWidth="2" />
      <line x1="58" y1="0" x2="58" y2="240" stroke="currentColor" strokeWidth="2" />
      {/* Center X + dotted compartments separated by double horizontal bars */}
      {[28, 88, 148, 208].map((cy) => (
        <g key={cy}>
          <path
            d={`M29 ${cy - 14} L51 ${cy + 8} M51 ${cy - 14} L29 ${cy + 8}`}
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="29" cy={cy - 3} r="1.8" fill="currentColor" />
          <circle cx="51" cy={cy - 3} r="1.8" fill="currentColor" />
          <line x1="26" y1={cy + 20} x2="54" y2={cy + 20} stroke="currentColor" strokeWidth="2" />
          <line x1="26" y1={cy + 26} x2="54" y2={cy + 26} stroke="currentColor" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Adire Rhythm Column — repeating cowrie, triple ledger bar, and stacked chevrons
 */
export function AdireRhythm({ className = '' }: TambariMotifProps) {
  return (
    <svg
      viewBox="0 0 80 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Top Cowrie */}
      <ellipse cx="40" cy="36" rx="18" ry="26" stroke="currentColor" strokeWidth="3.5" />
      <path d="M40 16 L37 28 L43 36 L37 44 L40 56" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />

      {/* Triple Ledger Bars */}
      <line x1="18" y1="84" x2="62" y2="84" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <line x1="18" y1="96" x2="62" y2="96" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <line x1="18" y1="108" x2="62" y2="108" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />

      {/* Stacked Triple Chevrons */}
      <path d="M18 150 L40 128 L62 150" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 168 L40 146 L62 168" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 186 L40 164 L62 186" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

      {/* Closing bar pair */}
      <line x1="24" y1="210" x2="56" y2="210" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="24" y1="222" x2="56" y2="222" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Diamond Lattice Tile — balanced textile weave geometry
 */
export function DiamondLatticeTile({ className = '' }: TambariMotifProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M60 12 L108 60 L60 108 L12 60 Z" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M60 30 L90 60 L60 90 L30 60 Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="60" cy="60" r="5" fill="currentColor" />
      <line x1="12" y1="12" x2="32" y2="32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <line x1="108" y1="12" x2="88" y2="32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <line x1="12" y1="108" x2="32" y2="88" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <line x1="108" y1="108" x2="88" y2="88" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Stepped Fret Tile — clean architectural meander motif
 */
export function SteppedFretTile({ className = '' }: TambariMotifProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 96 V40 H48 V72 H72 V24 H104 V96 H72 V64 H48 V96 Z"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="24" r="3.5" fill="currentColor" />
      <circle cx="88" cy="108" r="3.5" fill="currentColor" />
    </svg>
  );
}

/**
 * Extensible Motif Registry:
 * Add new inline motifs or reference static `.svg` files placed under `/public/patterns/tambari/`
 * and they automatically integrate into `<TambariBackdrop />`.
 */
export const TAMBARI_MOTIF_REGISTRY: TambariMotifEntry[] = [
  { id: 'tambari-seal', name: 'Tambari Royal Drum', category: 'tambari', Component: TambariSeal },
  { id: 'arewa-knot', name: 'Dagin Arewa Knot', category: 'arewa', Component: ArewaKnot },
  { id: 'cowrie-stamp', name: 'Cowrie Block Print', category: 'cowrie', Component: CowrieStamp },
  { id: 'diamond-lattice', name: 'Diamond Lattice', category: 'tile', Component: DiamondLatticeTile },
  { id: 'stepped-fret', name: 'Stepped Fret', category: 'tile', Component: SteppedFretTile },
  { id: 'bogolan-strip', name: 'Bogolan Strip Weave', category: 'band', Component: BogolanStrip },
  { id: 'adire-rhythm', name: 'Adire Rhythm Column', category: 'band', Component: AdireRhythm },
];

export function getTambariMotif(id: string): TambariMotifEntry {
  return TAMBARI_MOTIF_REGISTRY.find((m) => m.id === id) ?? TAMBARI_MOTIF_REGISTRY[0];
}
