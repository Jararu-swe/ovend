import {
  ensureSurfaceTextContrast,
  getReadableTextColor,
  normalizeHex,
} from './color-contrast';

export type TambariLayout = 'tiled' | 'corner-seals' | 'side-rails' | 'hero-watermark';
export type TambariCoreMotif =
  | 'arewa-knot'
  | 'tambari-drum'
  | 'cowrie-stamp'
  | 'diamond-lattice'
  | 'stepped-fret'
  | 'sunburst'
  | 'monogram-only';
export type TambariOuterFrame =
  | 'none'
  | 'single-ring'
  | 'double-ring'
  | 'diamond-frame'
  | 'arewa-loops';
export type TambariCornerMarks = 'none' | 'dots' | 'chevrons' | 'crosses';
export type TambariColorMode = 'auto' | 'primary' | 'accent' | 'custom';

export interface CustomTambariConfig {
  enabled: boolean;
  layout: TambariLayout;
  coreMotif: TambariCoreMotif;
  outerFrame: TambariOuterFrame;
  cornerMarks: TambariCornerMarks;
  spokes: 0 | 4 | 8;
  strokeWidth: 1.4 | 2.0 | 2.8;
  monogramText: string;
  density: 'airy' | 'balanced' | 'tight';
  scale: 'sm' | 'md' | 'lg';
  rotation: 0 | 15 | 45;
  opacity: number; // 2..16 %
  edgeFade: boolean;
  colorMode: TambariColorMode;
  customColor: string;
}

export const DEFAULT_CUSTOM_TAMBARI: CustomTambariConfig = {
  enabled: false,
  layout: 'tiled',
  coreMotif: 'arewa-knot',
  outerFrame: 'single-ring',
  cornerMarks: 'dots',
  spokes: 0,
  strokeWidth: 2.0,
  monogramText: '',
  density: 'balanced',
  scale: 'md',
  rotation: 0,
  opacity: 6,
  edgeFade: true,
  colorMode: 'auto',
  customColor: '#0e6b47',
};

export interface TambariPresetRecipe {
  id: string;
  name: string;
  subtitle: string;
  config: Partial<CustomTambariConfig>;
}

export const TAMBARI_PRESET_RECIPES: TambariPresetRecipe[] = [
  {
    id: 'arewa-seal',
    name: 'Arewa Merchant Seal',
    subtitle: 'Interlaced knot + subtle corner dots',
    config: {
      enabled: true,
      layout: 'tiled',
      coreMotif: 'arewa-knot',
      outerFrame: 'single-ring',
      cornerMarks: 'dots',
      spokes: 4,
      strokeWidth: 2.0,
      density: 'balanced',
      scale: 'md',
      rotation: 0,
      opacity: 6,
      edgeFade: true,
    },
  },
  {
    id: 'royal-drum',
    name: 'Royal Tambari Crest',
    subtitle: 'Corner hourglass drums with tension cords',
    config: {
      enabled: true,
      layout: 'corner-seals',
      coreMotif: 'tambari-drum',
      outerFrame: 'double-ring',
      cornerMarks: 'chevrons',
      spokes: 8,
      strokeWidth: 2.0,
      density: 'airy',
      scale: 'lg',
      rotation: 0,
      opacity: 8,
      edgeFade: false,
    },
  },
  {
    id: 'cowrie-atelier',
    name: 'Cowrie Block Print',
    subtitle: 'Hand-carved shell weave across canvas',
    config: {
      enabled: true,
      layout: 'tiled',
      coreMotif: 'cowrie-stamp',
      outerFrame: 'none',
      cornerMarks: 'dots',
      spokes: 0,
      strokeWidth: 2.0,
      density: 'balanced',
      scale: 'sm',
      rotation: 15,
      opacity: 5,
      edgeFade: true,
    },
  },
  {
    id: 'adire-rails',
    name: 'Bogolan Side Rails',
    subtitle: 'Architectural vertical strips framing content',
    config: {
      enabled: true,
      layout: 'side-rails',
      coreMotif: 'diamond-lattice',
      outerFrame: 'diamond-frame',
      cornerMarks: 'crosses',
      spokes: 4,
      strokeWidth: 2.0,
      density: 'tight',
      scale: 'sm',
      rotation: 0,
      opacity: 8,
      edgeFade: false,
    },
  },
  {
    id: 'atelier-monogram',
    name: 'Store Initials Crest',
    subtitle: 'Your monogram inside a custom Arewa ring',
    config: {
      enabled: true,
      layout: 'hero-watermark',
      coreMotif: 'monogram-only',
      outerFrame: 'arewa-loops',
      cornerMarks: 'chevrons',
      spokes: 8,
      strokeWidth: 2.0,
      density: 'airy',
      scale: 'lg',
      rotation: 0,
      opacity: 7,
      edgeFade: true,
    },
  },
];

export function sanitizeMonogram(input: string | undefined | null): string {
  if (!input || typeof input !== 'string') return '';
  return input
    .toUpperCase()
    .replace(/[^A-Z0-9&]/g, '')
    .slice(0, 2);
}

export function clampTambariOpacity(val: unknown): number {
  const num = Number(val);
  if (Number.isNaN(num)) return DEFAULT_CUSTOM_TAMBARI.opacity;
  return Math.max(2, Math.min(16, Math.round(num)));
}

export function normalizeCustomTambari(
  raw: Partial<CustomTambariConfig> | null | undefined
): CustomTambariConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_CUSTOM_TAMBARI };

  const validLayouts: TambariLayout[] = ['tiled', 'corner-seals', 'side-rails', 'hero-watermark'];
  const validCores: TambariCoreMotif[] = [
    'arewa-knot',
    'tambari-drum',
    'cowrie-stamp',
    'diamond-lattice',
    'stepped-fret',
    'sunburst',
    'monogram-only',
  ];
  const validFrames: TambariOuterFrame[] = [
    'none',
    'single-ring',
    'double-ring',
    'diamond-frame',
    'arewa-loops',
  ];
  const validCorners: TambariCornerMarks[] = ['none', 'dots', 'chevrons', 'crosses'];
  const validColorModes: TambariColorMode[] = ['auto', 'primary', 'accent', 'custom'];

  return {
    enabled: Boolean(raw.enabled),
    layout: validLayouts.includes(raw.layout as TambariLayout)
      ? (raw.layout as TambariLayout)
      : DEFAULT_CUSTOM_TAMBARI.layout,
    coreMotif: validCores.includes(raw.coreMotif as TambariCoreMotif)
      ? (raw.coreMotif as TambariCoreMotif)
      : DEFAULT_CUSTOM_TAMBARI.coreMotif,
    outerFrame: validFrames.includes(raw.outerFrame as TambariOuterFrame)
      ? (raw.outerFrame as TambariOuterFrame)
      : DEFAULT_CUSTOM_TAMBARI.outerFrame,
    cornerMarks: validCorners.includes(raw.cornerMarks as TambariCornerMarks)
      ? (raw.cornerMarks as TambariCornerMarks)
      : DEFAULT_CUSTOM_TAMBARI.cornerMarks,
    spokes: raw.spokes === 4 || raw.spokes === 8 ? raw.spokes : 0,
    strokeWidth:
      raw.strokeWidth === 1.4 || raw.strokeWidth === 2.8 ? raw.strokeWidth : 2.0,
    monogramText: sanitizeMonogram(raw.monogramText),
    density:
      raw.density === 'airy' || raw.density === 'tight' ? raw.density : 'balanced',
    scale: raw.scale === 'sm' || raw.scale === 'lg' ? raw.scale : 'md',
    rotation: raw.rotation === 15 || raw.rotation === 45 ? raw.rotation : 0,
    opacity: clampTambariOpacity(raw.opacity),
    edgeFade: raw.edgeFade !== undefined ? Boolean(raw.edgeFade) : true,
    colorMode: validColorModes.includes(raw.colorMode as TambariColorMode)
      ? (raw.colorMode as TambariColorMode)
      : 'auto',
    customColor: normalizeHex(raw.customColor, DEFAULT_CUSTOM_TAMBARI.customColor),
  };
}

export function parseCustomTambariFromDesignTokens(
  designTokens: string | Record<string, any> | null | undefined
): CustomTambariConfig {
  if (!designTokens) return { ...DEFAULT_CUSTOM_TAMBARI };
  try {
    const parsed =
      typeof designTokens === 'string' ? JSON.parse(designTokens) : designTokens;
    return normalizeCustomTambari(parsed?.tambari);
  } catch {
    return { ...DEFAULT_CUSTOM_TAMBARI };
  }
}

export function mergeCustomTambariIntoDesignTokens(
  designTokens: string | Record<string, any> | null | undefined,
  tambari: CustomTambariConfig
): string {
  let existing: Record<string, any> = {};
  if (designTokens) {
    try {
      existing =
        typeof designTokens === 'string'
          ? JSON.parse(designTokens)
          : { ...designTokens };
    } catch {
      existing = {};
    }
  }
  const next = {
    ...existing,
    tambari: normalizeCustomTambari(tambari),
  };
  return JSON.stringify(next);
}

/**
 * Resolves a safe stroke/ink color for the custom Tambari pattern against the storefront background
 * so dark/light themes never clash or become blinding.
 */
export function resolveCustomTambariColor(
  config: CustomTambariConfig,
  theme: {
    background_color: string;
    primary_color: string;
    accent_color: string;
  }
): string {
  const bg = normalizeHex(theme.background_color, '#ffffff');
  switch (config.colorMode) {
    case 'primary':
      return ensureSurfaceTextContrast(theme.primary_color, bg, 3.0);
    case 'accent':
      return ensureSurfaceTextContrast(theme.accent_color, bg, 3.0);
    case 'custom':
      return ensureSurfaceTextContrast(config.customColor, bg, 3.0);
    case 'auto':
    default:
      return getReadableTextColor(bg, '#ffffff', '#141917');
  }
}

export function getTambariTileSizePx(config: CustomTambariConfig): number {
  const base = config.scale === 'sm' ? 88 : config.scale === 'lg' ? 184 : 132;
  const densityMult = config.density === 'tight' ? 0.78 : config.density === 'airy' ? 1.32 : 1;
  return Math.round(base * densityMult);
}

/** Builds clean parameterized SVG inner primitives in a 120x120 coordinate space */
export function buildCustomTambariPaths(config: CustomTambariConfig): {
  frames: string[];
  spokes: string[];
  cores: string[];
  corners: string[];
  monogram: string;
} {
  const frames: string[] = [];
  const spokes: string[] = [];
  const cores: string[] = [];
  const corners: string[] = [];

  // 1. Outer Frame
  if (config.outerFrame === 'single-ring') {
    frames.push('<circle cx="60" cy="60" r="46" />');
  } else if (config.outerFrame === 'double-ring') {
    frames.push('<circle cx="60" cy="60" r="48" />');
    frames.push('<circle cx="60" cy="60" r="40" />');
  } else if (config.outerFrame === 'diamond-frame') {
    frames.push('<path d="M60 10 L110 60 L60 110 L10 60 Z" />');
  } else if (config.outerFrame === 'arewa-loops') {
    frames.push('<rect x="24" y="24" width="72" height="72" rx="22" />');
    frames.push('<rect x="24" y="24" width="72" height="72" rx="22" transform="rotate(45 60 60)" />');
  }

  // 2. Radial Spokes
  if (config.spokes >= 4) {
    spokes.push('<line x1="60" y1="8" x2="60" y2="20" />');
    spokes.push('<line x1="60" y1="100" x2="60" y2="112" />');
    spokes.push('<line x1="8" y1="60" x2="20" y2="60" />');
    spokes.push('<line x1="100" y1="60" x2="112" y2="60" />');
  }
  if (config.spokes === 8) {
    spokes.push('<line x1="22" y1="22" x2="31" y2="31" />');
    spokes.push('<line x1="98" y1="22" x2="89" y2="31" />');
    spokes.push('<line x1="22" y1="98" x2="31" y2="89" />');
    spokes.push('<line x1="98" y1="98" x2="89" y2="89" />');
  }

  // 3. Core Motif
  switch (config.coreMotif) {
    case 'arewa-knot':
      cores.push(
        '<path d="M60 28 C63 41 68 48 79 53 L92 60 L79 67 C68 72 63 79 60 92 C57 79 52 72 41 67 L28 60 L41 53 C52 48 57 41 60 28 Z" />'
      );
      if (!config.monogramText) {
        cores.push('<polygon points="60,48 72,60 60,72 48,60" />');
      }
      break;
    case 'tambari-drum':
      cores.push('<path d="M34 32 H86 L68 57 V63 L86 88 H34 L52 63 V57 L34 32 Z" />');
      cores.push('<line x1="30" y1="38" x2="90" y2="38" />');
      cores.push('<line x1="30" y1="82" x2="90" y2="82" />');
      if (!config.monogramText) {
        cores.push('<line x1="60" y1="38" x2="60" y2="82" />');
      }
      break;
    case 'cowrie-stamp':
      cores.push('<ellipse cx="60" cy="60" rx="22" ry="32" />');
      if (!config.monogramText) {
        cores.push('<path d="M60 33 L56 42 L63 50 L56 59 L64 67 L57 76 L60 87" />');
        cores.push('<path d="M46 49 L39 45 M45 60 L38 60 M46 71 L39 75" />');
        cores.push('<path d="M74 49 L81 45 M75 60 L82 60 M74 71 L81 75" />');
      }
      break;
    case 'diamond-lattice':
      cores.push('<path d="M60 26 L94 60 L60 94 L26 60 Z" />');
      if (!config.monogramText) {
        cores.push('<path d="M60 40 L80 60 L60 80 L40 60 Z" />');
        cores.push('<circle cx="60" cy="60" r="3" />');
      }
      break;
    case 'stepped-fret':
      cores.push('<path d="M34 86 V44 H52 V68 H68 V34 H86 V86 H68 V62 H52 V86 Z" />');
      break;
    case 'sunburst':
      cores.push('<circle cx="60" cy="60" r="18" />');
      cores.push('<path d="M60 24 L65 38 L79 29 L73 44 L89 43 L77 54 L92 60 L77 66 L89 77 L73 76 L79 91 L65 82 L60 96 L55 82 L41 91 L47 76 L31 77 L43 66 L28 60 L43 54 L31 43 L47 44 L41 29 L55 38 Z" />');
      break;
    case 'monogram-only':
      if (!config.monogramText) {
        cores.push('<circle cx="60" cy="60" r="16" />');
        cores.push('<circle cx="60" cy="60" r="4" />');
      }
      break;
  }

  // 4. Corner Marks
  if (config.cornerMarks === 'dots') {
    corners.push('<circle cx="14" cy="14" r="2.2" />');
    corners.push('<circle cx="106" cy="14" r="2.2" />');
    corners.push('<circle cx="14" cy="106" r="2.2" />');
    corners.push('<circle cx="106" cy="106" r="2.2" />');
  } else if (config.cornerMarks === 'chevrons') {
    corners.push('<path d="M10 20 L20 10" />');
    corners.push('<path d="M100 10 L110 20" />');
    corners.push('<path d="M10 100 L20 110" />');
    corners.push('<path d="M100 110 L110 100" />');
  } else if (config.cornerMarks === 'crosses') {
    corners.push('<path d="M11 14 H19 M15 10 V18" />');
    corners.push('<path d="M101 14 H109 M105 10 V18" />');
    corners.push('<path d="M11 106 H19 M15 102 V110" />');
    corners.push('<path d="M101 106 H109 M105 102 V110" />');
  }

  return {
    frames,
    spokes,
    cores,
    corners,
    monogram: sanitizeMonogram(config.monogramText),
  };
}

/**
 * Generates an encoded SVG data URI representing a vendor's custom Tambari tile.
 */
export function buildCustomTambariTileDataUri(
  config: CustomTambariConfig,
  strokeColor: string
): string {
  const { frames, spokes, cores, corners, monogram } = buildCustomTambariPaths(config);
  const sw = config.strokeWidth;
  const rot = config.rotation ? ` transform="rotate(${config.rotation} 60 60)"` : '';

  const textTag = monogram
    ? `<text x="60" y="65" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${
        monogram.length > 1 ? 18 : 22
      }" fill="${strokeColor}" stroke="none" letter-spacing="1">${monogram}</text>`
    : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120" fill="none" stroke="${strokeColor}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><g${rot}>${[
    ...frames,
    ...spokes,
    ...cores,
    ...corners,
  ].join('')}${textTag}</g></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
