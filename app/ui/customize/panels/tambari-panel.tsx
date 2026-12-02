'use client';

import { StoreTheme } from '@/app/lib/definitions';
import {
  CustomTambariConfig,
  DEFAULT_CUSTOM_TAMBARI,
  TAMBARI_PRESET_RECIPES,
  TambariColorMode,
  TambariCoreMotif,
  TambariCornerMarks,
  TambariLayout,
  TambariOuterFrame,
  clampTambariOpacity,
  mergeCustomTambariIntoDesignTokens,
  parseCustomTambariFromDesignTokens,
  resolveCustomTambariColor,
  sanitizeMonogram,
} from '@/app/lib/custom-tambari';
import { CustomTambariEmblem } from '@/app/ui/patterns/custom-store-tambari';

interface TambariPanelProps {
  theme: StoreTheme;
  onChange: (key: keyof StoreTheme, value: string | null) => void;
}

const LAYOUT_OPTIONS: { value: TambariLayout; label: string; desc: string }[] = [
  { value: 'tiled', label: 'Tiled Stamp', desc: 'Rhythmic wallpaper grid' },
  { value: 'corner-seals', label: 'Corner Seals', desc: 'Emblems anchored at edges' },
  { value: 'side-rails', label: 'Side Rails', desc: 'Vertical geometric borders' },
  { value: 'hero-watermark', label: 'Watermark', desc: 'Large atmospheric crest' },
];

const CORE_MOTIFS: { value: TambariCoreMotif; label: string }[] = [
  { value: 'arewa-knot', label: 'Arewa Knot' },
  { value: 'tambari-drum', label: 'Royal Drum' },
  { value: 'cowrie-stamp', label: 'Cowrie' },
  { value: 'diamond-lattice', label: 'Kano Diamond' },
  { value: 'stepped-fret', label: 'Stepped Fret' },
  { value: 'sunburst', label: 'Sunburst' },
  { value: 'monogram-only', label: 'Monogram' },
];

const OUTER_FRAMES: { value: TambariOuterFrame; label: string }[] = [
  { value: 'none', label: 'Open' },
  { value: 'single-ring', label: 'Ring' },
  { value: 'double-ring', label: 'Double' },
  { value: 'diamond-frame', label: 'Diamond' },
  { value: 'arewa-loops', label: 'Octagram' },
];

const CORNER_MARKS: { value: TambariCornerMarks; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'dots', label: 'Dots' },
  { value: 'chevrons', label: 'Chevrons' },
  { value: 'crosses', label: 'Crosses' },
];

const COLOR_MODES: { value: TambariColorMode; label: string }[] = [
  { value: 'auto', label: 'Auto Ink' },
  { value: 'primary', label: 'Brand' },
  { value: 'accent', label: 'Accent' },
  { value: 'custom', label: 'Custom' },
];

export default function TambariPanel({ theme, onChange }: TambariPanelProps) {
  const config = parseCustomTambariFromDesignTokens(theme.design_tokens);
  const resolvedInk = resolveCustomTambariColor(config, theme);

  const commit = (next: Partial<CustomTambariConfig>) => {
    const updated: CustomTambariConfig = {
      ...config,
      ...next,
    };
    const mergedJson = mergeCustomTambariIntoDesignTokens(theme.design_tokens, updated);
    onChange('design_tokens', mergedJson);
  };

  return (
    <div className="p-4 space-y-5">
      {/* Enable toggle & Live Preview Seal */}
      <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-xs">
        <div
          className="relative h-36 flex items-center justify-center overflow-hidden transition-colors"
          style={{ backgroundColor: theme.background_color || '#ffffff' }}
        >
          <div
            className="w-24 h-24 transition-all duration-300"
            style={{
              opacity: config.enabled ? Math.max(0.28, config.opacity / 22) : 0.16,
              color: resolvedInk,
            }}
          >
            <CustomTambariEmblem
              config={config}
              color={resolvedInk}
              className="w-full h-full"
            />
          </div>

          <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between">
            <span
              className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full backdrop-blur-sm"
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.55)',
                color: '#ffffff',
              }}
            >
              {config.enabled ? 'Active Backdrop' : 'Disabled'}
            </span>
            <span
              className="text-[10px] font-medium px-2 py-0.5 rounded-full backdrop-blur-sm"
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.55)',
                color: '#ffffff',
              }}
            >
              {clampTambariOpacity(config.opacity)}% subtle ink
            </span>
          </div>
        </div>

        <div className="px-3.5 py-3 flex items-center justify-between border-t border-slate-100">
          <div>
            <p className="text-xs font-bold text-slate-800">Storefront Tambari Backdrop</p>
            <p className="text-[10px] text-slate-400">
              Custom geometric emblem crafted for your store
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={config.enabled}
            onClick={() => commit({ enabled: !config.enabled })}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
              config.enabled ? 'bg-blue-600' : 'bg-slate-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ${
                config.enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Starter Recipes */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Starter Motifs (1-Tap)
        </label>
        <div className="grid grid-cols-1 gap-1.5">
          {TAMBARI_PRESET_RECIPES.map((recipe) => {
            const isActive =
              config.enabled &&
              config.coreMotif === recipe.config.coreMotif &&
              config.outerFrame === recipe.config.outerFrame &&
              config.layout === recipe.config.layout;
            const previewConfig: CustomTambariConfig = {
              ...config,
              ...recipe.config,
              enabled: true,
            };
            return (
              <button
                key={recipe.id}
                type="button"
                onClick={() => commit({ ...recipe.config, enabled: true })}
                className={`flex items-center gap-3 p-2 rounded-xl border text-left transition-all ${
                  isActive
                    ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-500'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div
                  className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0 border border-slate-100"
                  style={{ backgroundColor: theme.background_color || '#fafaf9' }}
                >
                  <CustomTambariEmblem
                    config={previewConfig}
                    color={resolvedInk}
                    className="h-7 w-7 opacity-80"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-800 truncate">{recipe.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{recipe.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Center Monogram */}
      <div className="space-y-1.5 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <label
            htmlFor="tambari-monogram"
            className="text-[10px] font-bold uppercase tracking-wider text-slate-400"
          >
            Center Store Initials (0–2 chars)
          </label>
          <span className="text-[10px] text-slate-400">Embedded inside seal</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            id="tambari-monogram"
            type="text"
            maxLength={2}
            value={config.monogramText}
            onChange={(e) => commit({ enabled: true, monogramText: sanitizeMonogram(e.target.value) })}
            placeholder="e.g. AK"
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold uppercase tracking-widest text-slate-800 placeholder:normal-case placeholder:tracking-normal placeholder:font-normal focus:border-blue-500 focus:outline-none"
          />
          {config.monogramText && (
            <button
              type="button"
              onClick={() => commit({ monogramText: '' })}
              className="px-2.5 py-2 text-[10px] font-semibold text-slate-500 hover:text-slate-700 rounded-xl border border-slate-200 hover:bg-slate-50"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Layout Placement */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Storefront Placement
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {LAYOUT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => commit({ enabled: true, layout: opt.value })}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                config.layout === opt.value
                  ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-500'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <p className="text-xs font-semibold text-slate-800">{opt.label}</p>
              <p className="text-[10px] text-slate-400">{opt.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Core Motif */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Core Motif
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {CORE_MOTIFS.map((motif) => {
            const active = config.coreMotif === motif.value;
            return (
              <button
                key={motif.value}
                type="button"
                onClick={() => commit({ enabled: true, coreMotif: motif.value })}
                className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all ${
                  active
                    ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-500'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <CustomTambariEmblem
                  config={{ ...config, coreMotif: motif.value, outerFrame: 'none', cornerMarks: 'none', spokes: 0 }}
                  color="#334155"
                  className="w-6 h-6 shrink-0"
                />
                <span className="text-[11px] font-medium text-slate-700 truncate">
                  {motif.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Outer Frame */}
      <div className="space-y-2">
        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Outer Frame
        </label>
        <div className="grid grid-cols-5 gap-1">
          {OUTER_FRAMES.map((frame) => (
            <button
              key={frame.value}
              type="button"
              onClick={() => commit({ enabled: true, outerFrame: frame.value })}
              className={`py-2 px-1 rounded-lg border text-[10px] font-semibold transition-all ${
                config.outerFrame === frame.value
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {frame.label}
            </button>
          ))}
        </div>
      </div>

      {/* Corner Accents & Radial Spokes */}
      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Corners
          </label>
          <div className="grid grid-cols-2 gap-1">
            {CORNER_MARKS.map((mark) => (
              <button
                key={mark.value}
                type="button"
                onClick={() => commit({ enabled: true, cornerMarks: mark.value })}
                className={`py-1.5 rounded-lg border text-[10px] font-semibold transition-all ${
                  config.cornerMarks === mark.value
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {mark.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Radial Spokes
          </label>
          <div className="grid grid-cols-3 gap-1">
            {([0, 4, 8] as const).map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => commit({ enabled: true, spokes: count })}
                className={`py-1.5 rounded-lg border text-[10px] font-semibold transition-all ${
                  config.spokes === count
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {count === 0 ? 'None' : `${count}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stroke Weight & Scale & Density */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Stroke
          </label>
          <div className="flex gap-1">
            {([
              { value: 1.4, label: 'Fine' },
              { value: 2.0, label: 'Med' },
              { value: 2.8, label: 'Bold' },
            ] as const).map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => commit({ enabled: true, strokeWidth: s.value })}
                className={`flex-1 py-1.5 rounded-lg border text-[10px] font-semibold ${
                  config.strokeWidth === s.value
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Scale
          </label>
          <div className="flex gap-1">
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => commit({ enabled: true, scale: sz })}
                className={`flex-1 py-1.5 rounded-lg border text-[10px] font-semibold uppercase ${
                  config.scale === sz
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Tilt
          </label>
          <div className="flex gap-1">
            {([0, 15, 45] as const).map((deg) => (
              <button
                key={deg}
                type="button"
                onClick={() => commit({ enabled: true, rotation: deg })}
                className={`flex-1 py-1.5 rounded-lg border text-[10px] font-semibold ${
                  config.rotation === deg
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {deg}°
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Density (shown for tiled & side-rails) */}
      {(config.layout === 'tiled' || config.layout === 'side-rails') && (
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Spacing Rhythm
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { value: 'airy', label: 'Airy' },
              { value: 'balanced', label: 'Balanced' },
              { value: 'tight', label: 'Woven' },
            ] as const).map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => commit({ enabled: true, density: d.value })}
                className={`py-1.5 rounded-lg border text-[11px] font-medium transition-all ${
                  config.density === d.value
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Contrast-Safe Intensity & Edge Fade */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="tambari-opacity"
              className="text-[10px] font-bold uppercase tracking-wider text-slate-400"
            >
              Backdrop Intensity (Contrast Safe)
            </label>
            <span className="text-[11px] font-semibold text-slate-700">
              {clampTambariOpacity(config.opacity)}%
            </span>
          </div>
          <input
            id="tambari-opacity"
            type="range"
            min={2}
            max={16}
            step={1}
            value={clampTambariOpacity(config.opacity)}
            onChange={(e) =>
              commit({ enabled: true, opacity: clampTambariOpacity(Number(e.target.value)) })
            }
            className="w-full accent-blue-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>Whisper (2%)</span>
            <span>Balanced (6%)</span>
            <span>Rich (16%)</span>
          </div>
        </div>

        <label className="flex items-center justify-between cursor-pointer py-1">
          <div>
            <span className="text-xs font-medium text-slate-700 block">Edge Vignette Fade</span>
            <span className="text-[10px] text-slate-400">
              Softens pattern behind central storefront copy
            </span>
          </div>
          <input
            type="checkbox"
            checked={config.edgeFade}
            onChange={(e) => commit({ enabled: true, edgeFade: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
        </label>
      </div>

      {/* Ink Color Mode */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Ink Color (Auto Contrast Guarded)
          </label>
          <span
            className="inline-block h-3.5 w-3.5 rounded-full border border-slate-300"
            style={{ backgroundColor: resolvedInk }}
            title={`Resolved ink: ${resolvedInk}`}
          />
        </div>
        <div className="grid grid-cols-4 gap-1">
          {COLOR_MODES.map((mode) => (
            <button
              key={mode.value}
              type="button"
              onClick={() => commit({ enabled: true, colorMode: mode.value })}
              className={`py-1.5 rounded-lg border text-[10px] font-semibold transition-all ${
                config.colorMode === mode.value
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {config.colorMode === 'custom' && (
          <div className="flex items-center gap-2 pt-1">
            <input
              type="color"
              value={config.customColor}
              onChange={(e) => commit({ enabled: true, customColor: e.target.value })}
              aria-label="Custom Tambari ink color"
              className="h-8 w-10 rounded-lg border border-slate-200 cursor-pointer p-0.5 bg-white"
            />
            <input
              type="text"
              value={config.customColor}
              onChange={(e) => commit({ enabled: true, customColor: e.target.value })}
              className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono text-slate-700"
              placeholder="#0e6b47"
            />
          </div>
        )}
      </div>

      {/* Reset custom tambari */}
      <button
        type="button"
        onClick={() => commit(DEFAULT_CUSTOM_TAMBARI)}
        className="w-full py-2 text-[11px] font-semibold text-slate-500 hover:text-red-600 transition-colors rounded-xl border border-slate-200 hover:border-red-200 hover:bg-red-50/40"
      >
        Reset Tambari to Default
      </button>
    </div>
  );
}
