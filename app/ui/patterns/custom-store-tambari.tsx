'use client';

import React, { useMemo } from 'react';
import { StoreTheme } from '@/app/lib/definitions';
import {
  CustomTambariConfig,
  buildCustomTambariTileDataUri,
  getTambariTileSizePx,
  parseCustomTambariFromDesignTokens,
  resolveCustomTambariColor,
  sanitizeMonogram,
} from '@/app/lib/custom-tambari';

/**
 * Standalone inline SVG preview of a vendor's custom Tambari seal.
 * Used both inside Tambari Studio and for Corner Seal / Hero Watermark placements.
 */
export function CustomTambariEmblem({
  config,
  color,
  className = '',
}: {
  config: CustomTambariConfig;
  color?: string;
  className?: string;
}) {
  const monogram = sanitizeMonogram(config.monogramText);
  const sw = config.strokeWidth;

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={color ? { color } : undefined}
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform={config.rotation ? `rotate(${config.rotation} 60 60)` : undefined}>
        {/* Outer Frame */}
        {config.outerFrame === 'single-ring' && <circle cx="60" cy="60" r="46" />}
        {config.outerFrame === 'double-ring' && (
          <>
            <circle cx="60" cy="60" r="48" />
            <circle cx="60" cy="60" r="40" />
          </>
        )}
        {config.outerFrame === 'diamond-frame' && (
          <path d="M60 10 L110 60 L60 110 L10 60 Z" />
        )}
        {config.outerFrame === 'arewa-loops' && (
          <>
            <rect x="24" y="24" width="72" height="72" rx="22" />
            <rect x="24" y="24" width="72" height="72" rx="22" transform="rotate(45 60 60)" />
          </>
        )}

        {/* Radial Spokes */}
        {config.spokes >= 4 && (
          <>
            <line x1="60" y1="8" x2="60" y2="20" />
            <line x1="60" y1="100" x2="60" y2="112" />
            <line x1="8" y1="60" x2="20" y2="60" />
            <line x1="100" y1="60" x2="112" y2="60" />
          </>
        )}
        {config.spokes === 8 && (
          <>
            <line x1="22" y1="22" x2="31" y2="31" />
            <line x1="98" y1="22" x2="89" y2="31" />
            <line x1="22" y1="98" x2="31" y2="89" />
            <line x1="98" y1="98" x2="89" y2="89" />
          </>
        )}

        {/* Core Motif */}
        {config.coreMotif === 'arewa-knot' && (
          <>
            <path d="M60 28 C63 41 68 48 79 53 L92 60 L79 67 C68 72 63 79 60 92 C57 79 52 72 41 67 L28 60 L41 53 C52 48 57 41 60 28 Z" />
            {!monogram && <polygon points="60,48 72,60 60,72 48,60" />}
          </>
        )}
        {config.coreMotif === 'tambari-drum' && (
          <>
            <path d="M34 32 H86 L68 57 V63 L86 88 H34 L52 63 V57 L34 32 Z" />
            <line x1="30" y1="38" x2="90" y2="38" />
            <line x1="30" y1="82" x2="90" y2="82" />
            {!monogram && <line x1="60" y1="38" x2="60" y2="82" />}
          </>
        )}
        {config.coreMotif === 'cowrie-stamp' && (
          <>
            <ellipse cx="60" cy="60" rx="22" ry="32" />
            {!monogram && (
              <>
                <path d="M60 33 L56 42 L63 50 L56 59 L64 67 L57 76 L60 87" />
                <path d="M46 49 L39 45 M45 60 L38 60 M46 71 L39 75" />
                <path d="M74 49 L81 45 M75 60 L82 60 M74 71 L81 75" />
              </>
            )}
          </>
        )}
        {config.coreMotif === 'diamond-lattice' && (
          <>
            <path d="M60 26 L94 60 L60 94 L26 60 Z" />
            {!monogram && (
              <>
                <path d="M60 40 L80 60 L60 80 L40 60 Z" />
                <circle cx="60" cy="60" r="3" fill="currentColor" stroke="none" />
              </>
            )}
          </>
        )}
        {config.coreMotif === 'stepped-fret' && (
          <path d="M34 86 V44 H52 V68 H68 V34 H86 V86 H68 V62 H52 V86 Z" />
        )}
        {config.coreMotif === 'sunburst' && (
          <>
            <circle cx="60" cy="60" r="18" />
            <path d="M60 24 L65 38 L79 29 L73 44 L89 43 L77 54 L92 60 L77 66 L89 77 L73 76 L79 91 L65 82 L60 96 L55 82 L41 91 L47 76 L31 77 L43 66 L28 60 L43 54 L31 43 L47 44 L41 29 L55 38 Z" />
          </>
        )}
        {config.coreMotif === 'monogram-only' && !monogram && (
          <>
            <circle cx="60" cy="60" r="16" />
            <circle cx="60" cy="60" r="4" fill="currentColor" stroke="none" />
          </>
        )}

        {/* Corner Marks */}
        {config.cornerMarks === 'dots' && (
          <>
            <circle cx="14" cy="14" r="2.2" fill="currentColor" stroke="none" />
            <circle cx="106" cy="14" r="2.2" fill="currentColor" stroke="none" />
            <circle cx="14" cy="106" r="2.2" fill="currentColor" stroke="none" />
            <circle cx="106" cy="106" r="2.2" fill="currentColor" stroke="none" />
          </>
        )}
        {config.cornerMarks === 'chevrons' && (
          <>
            <path d="M10 20 L20 10" />
            <path d="M100 10 L110 20" />
            <path d="M10 100 L20 110" />
            <path d="M100 110 L110 100" />
          </>
        )}
        {config.cornerMarks === 'crosses' && (
          <>
            <path d="M11 14 H19 M15 10 V18" />
            <path d="M101 14 H109 M105 10 V18" />
            <path d="M11 106 H19 M15 102 V110" />
            <path d="M101 106 H109 M105 102 V110" />
          </>
        )}

        {/* Store Monogram Inside Seal */}
        {monogram && (
          <text
            x="60"
            y="65"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontWeight="700"
            fontSize={monogram.length > 1 ? 18 : 22}
            fill="currentColor"
            stroke="none"
            letterSpacing="1"
          >
            {monogram}
          </text>
        )}
      </g>
    </svg>
  );
}

/**
 * Storefront-wide background layer rendering the vendor's custom-composed Tambari pattern
 * behind storefront content with automatic contrast & opacity calibration.
 */
export function StorefrontTambariLayer({ theme }: { theme: StoreTheme }) {
  const config = useMemo(
    () => parseCustomTambariFromDesignTokens(theme.design_tokens),
    [theme.design_tokens]
  );

  const inkColor = useMemo(
    () => resolveCustomTambariColor(config, theme),
    [config, theme]
  );

  const dataUri = useMemo(() => {
    if (!config.enabled) return '';
    return buildCustomTambariTileDataUri(config, inkColor);
  }, [config, inkColor]);

  if (!config.enabled) return null;

  const opacity = config.opacity / 100;
  const tileSize = getTambariTileSizePx(config);
  const sealSizeClass =
    config.scale === 'sm'
      ? 'h-48 w-48 md:h-64 md:w-64'
      : config.scale === 'lg'
        ? 'h-80 w-80 md:h-[28rem] md:w-[28rem]'
        : 'h-64 w-64 md:h-80 md:w-80';

  const maskStyle: React.CSSProperties = config.edgeFade
    ? {
        maskImage:
          'radial-gradient(ellipse 85% 75% at 50% 42%, rgba(0,0,0,0.45) 0%, black 75%, transparent 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 85% 75% at 50% 42%, rgba(0,0,0,0.45) 0%, black 75%, transparent 100%)',
      }
    : {};

  if (config.layout === 'corner-seals') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        style={{ opacity }}
      >
        <div className="absolute -top-12 -right-12">
          <CustomTambariEmblem config={config} color={inkColor} className={sealSizeClass} />
        </div>
        <div className="absolute -bottom-14 -left-14">
          <CustomTambariEmblem config={config} color={inkColor} className={sealSizeClass} />
        </div>
      </div>
    );
  }

  if (config.layout === 'hero-watermark') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-start justify-center overflow-hidden pt-20"
        style={{ opacity, ...maskStyle }}
      >
        <CustomTambariEmblem
          config={config}
          color={inkColor}
          className="h-72 w-72 sm:h-96 sm:w-96 md:h-[30rem] md:w-[30rem]"
        />
      </div>
    );
  }

  if (config.layout === 'side-rails') {
    const railWidth = config.scale === 'sm' ? 40 : config.scale === 'lg' ? 72 : 54;
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden md:block overflow-hidden"
        style={{ opacity }}
      >
        <div
          className="absolute inset-y-0 left-3"
          style={{
            width: `${railWidth}px`,
            backgroundImage: `url("${dataUri}")`,
            backgroundRepeat: 'repeat-y',
            backgroundSize: `${railWidth}px ${railWidth}px`,
          }}
        />
        <div
          className="absolute inset-y-0 right-3"
          style={{
            width: `${railWidth}px`,
            backgroundImage: `url("${dataUri}")`,
            backgroundRepeat: 'repeat-y',
            backgroundSize: `${railWidth}px ${railWidth}px`,
          }}
        />
      </div>
    );
  }

  // Default: 'tiled'
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        opacity,
        backgroundImage: `url("${dataUri}")`,
        backgroundRepeat: 'repeat',
        backgroundSize: `${tileSize}px ${tileSize}px`,
        ...maskStyle,
      }}
    />
  );
}
