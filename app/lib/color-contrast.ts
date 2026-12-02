/**
 * Pure WCAG 2.1 color contrast, luminance, and saturation utilities
 * used across storefront theme presets, renderers, and the Theme Customizer.
 */

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export function normalizeHex(hex: string | null | undefined, fallback = '#000000'): string {
  if (!hex || typeof hex !== 'string') return fallback;
  const trimmed = hex.trim();
  const raw = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    return `#${raw[0]}${raw[0]}${raw[1]}${raw[1]}${raw[2]}${raw[2]}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw)) {
    return `#${raw}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{8}$/.test(raw)) {
    return `#${raw.slice(0, 6)}`.toLowerCase();
  }
  return fallback;
}

export function hexToRgb(hex: string): RgbColor {
  const clean = normalizeHex(hex).slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function hexToHsl(hex: string): HslColor {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l: Math.round(l * 100) };
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  switch (max) {
    case rn:
      h = (gn - bn) / d + (gn < bn ? 6 : 0);
      break;
    case gn:
      h = (bn - rn) / d + 2;
      break;
    default:
      h = (rn - gn) / d + 4;
      break;
  }
  h /= 6;
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex({ h, s, l }: HslColor): string {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const val = Math.round(ln * 255);
    return rgbToHex({ r: val, g: val, b: val });
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return rgbToHex({
    r: hue2rgb(p, q, hn + 1 / 3) * 255,
    g: hue2rgb(p, q, hn) * 255,
    b: hue2rgb(p, q, hn - 1 / 3) * 255,
  });
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function isDarkColor(hex: string | null | undefined, threshold = 0.35): boolean {
  return getRelativeLuminance(normalizeHex(hex, '#ffffff')) < threshold;
}

/**
 * Extracts the first hex stop from a CSS linear/radial gradient string, or normalizes a flat color.
 */
export function extractRepresentativeColor(colorOrGradient: string | null | undefined, fallback = '#0f172a'): string {
  if (!colorOrGradient) return fallback;
  const hexMatches = colorOrGradient.match(/#[0-9a-fA-F]{3,8}/g);
  if (!hexMatches || hexMatches.length === 0) return fallback;
  if (hexMatches.length === 1) return normalizeHex(hexMatches[0], fallback);

  // Average the luminances/RGB of the first two gradient stops for button text decisions
  const c1 = hexToRgb(hexMatches[0]);
  const c2 = hexToRgb(hexMatches[1]);
  return rgbToHex({
    r: (c1.r + c2.r) / 2,
    g: (c1.g + c2.g) / 2,
    b: (c1.b + c2.b) / 2,
  });
}

/**
 * Returns whichever foreground candidate achieves the highest contrast against background.
 * Guarantees crisp readability even on yellow, lime, gold, platinum, or white surfaces.
 */
export function getReadableTextColor(
  backgroundHexOrGradient: string | null | undefined,
  lightCandidate = '#ffffff',
  darkCandidate = '#0f172a'
): string {
  const bg = extractRepresentativeColor(backgroundHexOrGradient);
  const lightRatio = getContrastRatio(lightCandidate, bg);
  const darkRatio = getContrastRatio(darkCandidate, bg);

  if (lightRatio >= 4.5 || darkRatio >= 4.5) {
    return lightRatio >= darkRatio ? lightCandidate : darkCandidate;
  }

  // On mid-luminance colors (L ~ 0.18–0.24), fall back to deep charcoal/black so contrast stays >= 4.5:1
  const blackRatio = getContrastRatio('#000000', bg);
  return lightRatio >= blackRatio ? lightCandidate : '#000000';
}

/**
 * Adjusts luminance (preserving hue) of a foreground color until it meets `minRatio` contrast
 * against `surfaceHex`. Returns original hex immediately if it already meets `minRatio`.
 */
export function ensureSurfaceTextContrast(
  fgHex: string | null | undefined,
  surfaceHex: string | null | undefined,
  minRatio = 4.5
): string {
  const fg = normalizeHex(fgHex, '#0f172a');
  const surface = normalizeHex(surfaceHex, '#ffffff');
  if (getContrastRatio(fg, surface) >= minRatio) {
    return fg;
  }

  const hsl = hexToHsl(fg);
  const surfaceIsDark = isDarkColor(surface);
  const step = surfaceIsDark ? 4 : -4;
  let candidate = { ...hsl };

  // Also cap extreme saturation slightly when shifting lightness into readable bounds
  if (candidate.s > 82) {
    candidate.s = 76;
  }

  for (let i = 0; i < 25; i++) {
    candidate.l = Math.max(4, Math.min(96, candidate.l + step));
    const candidateHex = hslToHex(candidate);
    if (getContrastRatio(candidateHex, surface) >= minRatio) {
      return candidateHex;
    }
    if ((surfaceIsDark && candidate.l >= 96) || (!surfaceIsDark && candidate.l <= 4)) {
      break;
    }
  }

  return surfaceIsDark ? '#f8fafc' : '#0f172a';
}

/**
 * Generates an accessible glassmorphism background tint matching light or dark surfaces.
 * Fixes dark-theme cards turning washed-out white when `glass_effect` is enabled.
 */
export function getAdaptiveGlassSurface(
  surfaceHex: string | null | undefined,
  opacity = 0.72
): string {
  const surface = normalizeHex(surfaceHex, '#ffffff');
  const { r, g, b } = hexToRgb(surface);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

/**
 * Returns subtle muted secondary text color calibrated to the underlying surface.
 */
export function getMutedTextColor(surfaceHex: string | null | undefined): string {
  return isDarkColor(surfaceHex) ? '#a1a1aa' : '#52525b';
}

/**
 * Clamps extreme saturation while preserving perceptual identity.
 */
export function tameSaturation(hex: string, maxSaturation: number): string {
  const hsl = hexToHsl(normalizeHex(hex));
  if (hsl.s <= maxSaturation) return normalizeHex(hex);
  return hslToHex({ ...hsl, s: maxSaturation });
}

export interface PaletteHealthReport {
  textOnBg: number;
  textOnSurface: number;
  headingOnSurface: number;
  buttonTextOnPrimary: number;
  buttonTextColor: string;
  adaptivePrimaryOnSurface: string;
  bgSaturation: number;
  textSaturation: number;
  primarySaturation: number;
  issues: string[];
}

export function analyzePaletteHealth(palette: {
  primary_color: string;
  secondary_color: string;
  background_color: string;
  text_color: string;
  accent_color: string;
  surface_color: string;
  heading_color: string;
  primary_gradient?: string | null;
}): PaletteHealthReport {
  const bg = normalizeHex(palette.background_color, '#ffffff');
  const surface = normalizeHex(palette.surface_color, '#ffffff');
  const text = normalizeHex(palette.text_color, '#0f172a');
  const heading = normalizeHex(palette.heading_color, '#0f172a');
  const primary = normalizeHex(palette.primary_color, '#0e6b47');

  const textOnBg = getContrastRatio(text, bg);
  const textOnSurface = getContrastRatio(text, surface);
  const headingOnSurface = getContrastRatio(heading, surface);
  const buttonTextColor = getReadableTextColor(palette.primary_gradient || primary);
  const buttonTextOnPrimary = getContrastRatio(
    buttonTextColor,
    extractRepresentativeColor(palette.primary_gradient || primary)
  );
  const adaptivePrimaryOnSurface = ensureSurfaceTextContrast(primary, surface, 4.5);

  const bgSaturation = hexToHsl(bg).s;
  const textSaturation = hexToHsl(text).s;
  const primarySaturation = hexToHsl(primary).s;

  const issues: string[] = [];
  if (textOnBg < 4.5) issues.push(`Body text contrast on background is low (${textOnBg.toFixed(1)}:1 < 4.5:1)`);
  if (textOnSurface < 4.5) issues.push(`Body text contrast on card surface is low (${textOnSurface.toFixed(1)}:1 < 4.5:1)`);
  if (headingOnSurface < 4.5) issues.push(`Heading contrast on surface is low (${headingOnSurface.toFixed(1)}:1 < 4.5:1)`);
  if (bgSaturation > 60 && hexToHsl(bg).l > 12 && hexToHsl(bg).l < 97) {
    issues.push(`Background saturation (${bgSaturation}%) may feel harsh`);
  }
  if (textSaturation > 65) {
    issues.push(`Body text saturation (${textSaturation}%) reduces reading comfort`);
  }

  return {
    textOnBg,
    textOnSurface,
    headingOnSurface,
    buttonTextOnPrimary,
    buttonTextColor,
    adaptivePrimaryOnSurface,
    bgSaturation,
    textSaturation,
    primarySaturation,
    issues,
  };
}
