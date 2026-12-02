import { describe, it, expect } from 'vitest';
import { TEMPLATES } from './template-presets';
import { getButtonStyles } from './utils';
import {
  analyzePaletteHealth,
  ensureSurfaceTextContrast,
  extractRepresentativeColor,
  getAdaptiveGlassSurface,
  getContrastRatio,
  getReadableTextColor,
  hexToHsl,
  isDarkColor,
} from './color-contrast';

describe('Storefront Theme Contrast & Saturation Audit', () => {
  it('verifies all 34 preset themes meet WCAG AA contrast on background and card surfaces', () => {
    for (const template of TEMPLATES) {
      const t = template.theme;
      const textOnBg = getContrastRatio(t.text_color, t.background_color);
      const textOnSurface = getContrastRatio(t.text_color, t.surface_color);
      const headingOnSurface = getContrastRatio(t.heading_color, t.surface_color);

      expect(
        textOnBg,
        `${template.id}: text_color (${t.text_color}) on background (${t.background_color})`
      ).toBeGreaterThanOrEqual(4.5);

      expect(
        textOnSurface,
        `${template.id}: text_color (${t.text_color}) on surface (${t.surface_color})`
      ).toBeGreaterThanOrEqual(4.5);

      expect(
        headingOnSurface,
        `${template.id}: heading_color (${t.heading_color}) on surface (${t.surface_color})`
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('verifies all 34 preset themes tame body text and tinted background saturation', () => {
    for (const template of TEMPLATES) {
      const t = template.theme;
      const textSat = hexToHsl(t.text_color).s;
      const bgHsl = hexToHsl(t.background_color);

      // Body text should stay comfortable to read without neon glare
      expect(
        textSat,
        `${template.id}: body text (${t.text_color}) saturation is ${textSat}%`
      ).toBeLessThanOrEqual(62);

      // Tinted backgrounds (excluding pure neutrals/pinned tropical-paradise) shouldn't hit blinding neon saturation
      if (
        template.id !== 'tropical-paradise' &&
        bgHsl.l > 12 &&
        bgHsl.l < 97
      ) {
        expect(
          bgHsl.s,
          `${template.id}: background (${t.background_color}) saturation is ${bgHsl.s}%`
        ).toBeLessThanOrEqual(55);
      }
    }
  });

  it('guarantees >= 4.5:1 button label contrast when customizing button_style across all 34 themes', () => {
    const buttonStyles = ['solid', 'outline', 'soft', 'glass'] as const;

    for (const template of TEMPLATES) {
      for (const buttonStyle of buttonStyles) {
        const customized = { ...template.theme, button_style: buttonStyle };
        const btn = getButtonStyles(customized);
        const surfaceBg = customized.surface_color || customized.background_color;

        if (buttonStyle === 'solid') {
          const btnBgRaw = (btn.style as any).background || customized.primary_color;
          const btnBgRep = extractRepresentativeColor(btnBgRaw, customized.primary_color);
          const ratio = getContrastRatio((btn.style as any).color, btnBgRep);

          expect(
            ratio,
            `${template.id} [solid]: text ${(btn.style as any).color} on ${btnBgRaw}`
          ).toBeGreaterThanOrEqual(4.5);
        } else {
          const ratio = getContrastRatio((btn.style as any).color, surfaceBg);
          expect(
            ratio,
            `${template.id} [${buttonStyle}]: text ${(btn.style as any).color} on ${surfaceBg}`
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it('handles extreme custom primary colors and preserves surface contrast', () => {
    const extremePrimaries = ['#facc15', '#e2e8f0', '#84cc16', '#000000', '#c084fc', '#ffffff'];
    const surfaces = ['#ffffff', '#0f172a', '#faf8f4'];

    for (const primary of extremePrimaries) {
      for (const surface of surfaces) {
        const adaptedText = ensureSurfaceTextContrast(primary, surface, 4.5);
        expect(getContrastRatio(adaptedText, surface)).toBeGreaterThanOrEqual(4.5);

        const solidBtnText = getReadableTextColor(primary);
        expect(getContrastRatio(solidBtnText, primary)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('keeps dark glassmorphism cards dark when glass_effect is enabled on dark themes', () => {
    const darkGlassThemes = TEMPLATES.filter(
      (t) => t.theme.glass_effect && isDarkColor(t.theme.surface_color)
    );

    expect(darkGlassThemes.length).toBeGreaterThan(0);

    for (const template of darkGlassThemes) {
      const glassRgba = getAdaptiveGlassSurface(template.theme.surface_color, 0.58);
      // Should never regress to rgba(255, 255, 255, ...)
      expect(glassRgba.startsWith('rgba(255, 255, 255,')).toBe(false);
    }
  });

  it('flags harsh saturation and low contrast via analyzePaletteHealth when customizing poorly', () => {
    const report = analyzePaletteHealth({
      primary_color: '#facc15',
      secondary_color: '#eab308',
      background_color: '#ff00ff',
      surface_color: '#ffffff',
      text_color: '#ff88ff',
      heading_color: '#cccccc',
      accent_color: '#00ffff',
      primary_gradient: null,
    });

    expect(report.issues.length).toBeGreaterThanOrEqual(3);
    expect(report.buttonTextColor).toBe('#0f172a');
    expect(getContrastRatio(report.adaptivePrimaryOnSurface, '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });
});
