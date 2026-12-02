import { describe, it, expect } from 'vitest';
import {
  DEFAULT_CUSTOM_TAMBARI,
  TAMBARI_PRESET_RECIPES,
  buildCustomTambariTileDataUri,
  clampTambariOpacity,
  mergeCustomTambariIntoDesignTokens,
  normalizeCustomTambari,
  parseCustomTambariFromDesignTokens,
  resolveCustomTambariColor,
  sanitizeMonogram,
} from './custom-tambari';
import { getContrastRatio } from './color-contrast';

describe('custom-tambari generator & guardrails', () => {
  it('sanitizes monogram inputs and prevents SVG/HTML injection', () => {
    expect(sanitizeMonogram('<script>ab</script>')).toBe('SC');
    expect(sanitizeMonogram('  ak-store ')).toBe('AK');
    expect(sanitizeMonogram('a&b')).toBe('A&');
    expect(sanitizeMonogram('!@#$')).toBe('');
    expect(sanitizeMonogram(null)).toBe('');
  });

  it('clamps pattern opacity strictly to contrast-safe [2, 16] bounds', () => {
    expect(clampTambariOpacity(-10)).toBe(2);
    expect(clampTambariOpacity(0)).toBe(2);
    expect(clampTambariOpacity(8.4)).toBe(8);
    expect(clampTambariOpacity(95)).toBe(16);
    expect(clampTambariOpacity('not-a-number')).toBe(DEFAULT_CUSTOM_TAMBARI.opacity);
  });

  it('normalizes malformed payloads back to valid geometric options', () => {
    const normalized = normalizeCustomTambari({
      enabled: true,
      layout: 'invalid-layout' as any,
      coreMotif: 'unknown' as any,
      spokes: 12 as any,
      strokeWidth: 9 as any,
      rotation: 90 as any,
      opacity: 40,
      monogramText: 'k<',
      customColor: 'not-hex',
    });

    expect(normalized.enabled).toBe(true);
    expect(normalized.layout).toBe('tiled');
    expect(normalized.coreMotif).toBe('arewa-knot');
    expect(normalized.spokes).toBe(0);
    expect(normalized.strokeWidth).toBe(2.0);
    expect(normalized.rotation).toBe(0);
    expect(normalized.opacity).toBe(16);
    expect(normalized.monogramText).toBe('K');
    expect(normalized.customColor).toBe(DEFAULT_CUSTOM_TAMBARI.customColor);
  });

  it('round-trips custom tambari inside design_tokens without clobbering other design tokens', () => {
    const existingTokens = JSON.stringify({
      spacing: { grid_gap: '1.5rem' },
      radii: { card: '16px' },
    });

    const updated = {
      ...DEFAULT_CUSTOM_TAMBARI,
      enabled: true,
      layout: 'corner-seals' as const,
      coreMotif: 'tambari-drum' as const,
      monogramText: 'za',
      opacity: 9,
    };

    const merged = mergeCustomTambariIntoDesignTokens(existingTokens, updated);
    const parsedJson = JSON.parse(merged);

    expect(parsedJson.spacing.grid_gap).toBe('1.5rem');
    expect(parsedJson.radii.card).toBe('16px');

    const extracted = parseCustomTambariFromDesignTokens(merged);
    expect(extracted.enabled).toBe(true);
    expect(extracted.layout).toBe('corner-seals');
    expect(extracted.coreMotif).toBe('tambari-drum');
    expect(extracted.monogramText).toBe('ZA');
    expect(extracted.opacity).toBe(9);
  });

  it('renders valid SVG data URIs for every starter Tambari recipe', () => {
    for (const recipe of TAMBARI_PRESET_RECIPES) {
      const cfg = normalizeCustomTambari({
        ...DEFAULT_CUSTOM_TAMBARI,
        ...recipe.config,
        monogramText: 'AZ',
      });
      const uri = buildCustomTambariTileDataUri(cfg, '#0e6b47');
      expect(uri.startsWith('data:image/svg+xml,')).toBe(true);

      const decoded = decodeURIComponent(uri.replace('data:image/svg+xml,', ''));
      expect(decoded).toContain('<svg ');
      expect(decoded).toContain('viewBox="0 0 120 120"');
      expect(decoded).toContain('>AZ</text>');
      expect(decoded.endsWith('</svg>')).toBe(true);
    }
  });

  it('enforces readable contrast for ink colors against dark and light backgrounds', () => {
    const themes = [
      { background_color: '#020617', primary_color: '#0f172a', accent_color: '#1e293b' },
      { background_color: '#ffffff', primary_color: '#f8fafc', accent_color: '#e2e8f0' },
      { background_color: '#faf8f4', primary_color: '#0e6b47', accent_color: '#d97706' },
    ];

    const modes = ['auto', 'primary', 'accent', 'custom'] as const;

    for (const theme of themes) {
      for (const colorMode of modes) {
        const cfg = normalizeCustomTambari({
          enabled: true,
          colorMode,
          customColor: theme.background_color, // deliberately adversarial same-as-bg ink
        });
        const ink = resolveCustomTambariColor(cfg, theme);
        const ratio = getContrastRatio(ink, theme.background_color);
        expect(ratio).toBeGreaterThanOrEqual(3.0);
      }
    }
  });
});
