import React, { useId } from 'react';
import { BOTTLE_CAPACITY, LIQUID_THEMES } from '../data/catalog';
import { isBottleComplete } from '../engine/puzzleEngine';
import type { Bottle, BottleDesignId, LiquidThemeId } from '../types/game';

interface GlassBottleProps {
  bottle: Bottle;
  index: number;
  capacity?: number;
  design: BottleDesignId;
  liquidTheme: LiquidThemeId;
  isSelected: boolean;
  isValidTarget: boolean;
  isInvalidShake: boolean;
  isHintSource: boolean;
  isHintTarget: boolean;
  isHiddenForPour?: boolean;
  isReceiving?: boolean;
  isJustCompleted?: boolean;
  showSymbols: boolean;
  /** Render a temporary trimmed count during pour animation */
  visibleLengthOverride?: number;
  width: number;
  height: number;
  onClick?: (index: number) => void;
  buttonRef?: (el: HTMLButtonElement | null) => void;
  disabled?: boolean;
  /** Optional interactive preview mode (shop/splash) */
  staticOnly?: boolean;
  /** Shifts palette indices so every level showcases distinct colors from the full spectrum */
  colorOffset?: number;
  /** True for indices that remain frosted/hidden until exposed at top */
  hiddenSegments?: boolean[];
}

/** SVG interior clip geometry & exterior glass contour for all 4 bottle designs */
function getBottlePaths(design: BottleDesignId): {
  body: string;
  clip: string;
  rimY: number;
  innerTop: number;
  innerBottom: number;
  innerLeft: number;
  innerRight: number;
  neckLeft: number;
  neckRight: number;
} {
  switch (design) {
    case 'faceted':
      return {
        body: 'M30 14 H70 V26 L88 46 V178 L72 198 H28 L12 178 V46 L30 26 Z',
        clip: 'M17 48 L33 30 H67 L83 48 V176 L69 193 H31 L17 176 Z',
        rimY: 14,
        innerTop: 52,
        innerBottom: 192,
        innerLeft: 16,
        innerRight: 84,
        neckLeft: 30,
        neckRight: 70,
      };
    case 'flagon':
      return {
        body: 'M33 14 H67 V28 C67 37 86 44 88 68 V168 C88 189 75 198 50 198 C25 198 12 189 12 168 V68 C14 44 33 37 33 28 Z',
        clip: 'M17 68 C19 49 36 42 36 30 H64 C64 42 81 49 83 68 V167 C83 185 72 193 50 193 C28 193 17 185 17 167 Z',
        rimY: 14,
        innerTop: 56,
        innerBottom: 192,
        innerLeft: 16,
        innerRight: 84,
        neckLeft: 33,
        neckRight: 67,
      };
    case 'amphora':
      return {
        body: 'M29 14 H71 V25 C71 33 84 42 84 62 V168 C84 188 70 199 50 199 C30 199 16 188 16 168 V62 C16 42 29 33 29 25 Z',
        clip: 'M21 63 C21 46 33 36 33 28 H67 C67 36 79 46 79 63 V167 C79 184 67 194 50 194 C33 194 21 184 21 167 Z',
        rimY: 14,
        innerTop: 52,
        innerBottom: 193,
        innerLeft: 20,
        innerRight: 80,
        neckLeft: 29,
        neckRight: 71,
      };
    case 'cylinder':
    default:
      return {
        body: 'M22 16 H78 V25 C78 29 82 32 82 38 V168 C82 187 68 199 50 199 C32 199 18 187 18 168 V38 C18 32 22 29 22 25 Z',
        clip: 'M22 38 V168 C22 184 35 194 50 194 C65 194 78 184 78 168 V38 Z',
        rimY: 16,
        innerTop: 50,
        innerBottom: 194,
        innerLeft: 22,
        innerRight: 78,
        neckLeft: 22,
        neckRight: 78,
      };
  }
}

export const GlassBottle: React.FC<GlassBottleProps> = ({
  bottle,
  index,
  capacity = BOTTLE_CAPACITY,
  design,
  liquidTheme,
  isSelected,
  isValidTarget,
  isInvalidShake,
  isHintSource,
  isHintTarget,
  isHiddenForPour = false,
  isReceiving = false,
  isJustCompleted = false,
  showSymbols,
  visibleLengthOverride,
  width,
  height,
  onClick,
  buttonRef,
  disabled = false,
  staticOnly = false,
  colorOffset = 0,
  hiddenSegments,
}) => {
  const uid = useId().replace(/:/g, '');
  const paths = getBottlePaths(design);
  const swatches = LIQUID_THEMES[liquidTheme] || LIQUID_THEMES.glacial;
  const pickSwatch = (cid: number) => swatches[(cid + colorOffset) % swatches.length];
  const complete = isBottleComplete(bottle, capacity);
  const displayLen = visibleLengthOverride !== undefined ? visibleLengthOverride : bottle.length;
  const displayBottle = bottle.slice(0, displayLen);

  const liquidZoneH = paths.innerBottom - paths.innerTop;
  const unitH = liquidZoneH / capacity;

  const glowColor =
    complete && bottle.length > 0
      ? pickSwatch(bottle[0])?.glow || 'rgba(56,189,248,0.55)'
      : isSelected
        ? 'rgba(125,211,252,0.52)'
        : isHintSource || isHintTarget
          ? 'rgba(165,243,252,0.7)'
          : 'transparent';

  const content = (
    <div
      className={`relative flex items-center justify-center transition-transform duration-200 ease-out ${
        isJustCompleted ? 'animate-bottle-complete' : ''
      }`}
      style={{
        width,
        height,
        opacity: isHiddenForPour ? 0.14 : 1,
        transform: isSelected
          ? 'translateY(-14px) scale(1.04)'
          : isInvalidShake
            ? 'translateX(-4px)'
            : 'translateY(0) scale(1)',
        filter:
          glowColor !== 'transparent' ? `drop-shadow(0 8px 18px ${glowColor})` : undefined,
      }}
    >
      {/* Hint directional beacon above bottle */}
      {(isHintSource || isHintTarget) && !staticOnly && (
        <div className="pointer-events-none absolute -top-5 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] font-semibold tracking-wider text-cyan-200">
          {isHintSource ? 'FROM' : 'TO'}
        </div>
      )}

      {/* Subtle halo ring for hint / valid target */}
      {(isHintSource || isHintTarget) && !staticOnly && (
        <div
          className="animate-hint-ring pointer-events-none absolute -inset-1 rounded-[26px]"
          style={{
            border: isHintSource
              ? '1.5px solid rgba(103,232,249,0.85)'
              : '1.5px solid rgba(196,181,253,0.9)',
            boxShadow: isHintSource
              ? 'inset 0 0 14px rgba(34,211,238,0.22)'
              : 'inset 0 0 14px rgba(167,139,250,0.25)',
          }}
        />
      )}

      <svg
        viewBox="0 0 100 210"
        className="h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={`clip-${uid}`}>
            <path d={paths.clip} />
          </clipPath>

          <linearGradient id={`glass-body-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(224,242,254,0.24)" />
            <stop offset="18%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="50%" stopColor="rgba(186,230,253,0.04)" />
            <stop offset="82%" stopColor="rgba(148,163,255,0.08)" />
            <stop offset="100%" stopColor="rgba(224,242,254,0.22)" />
          </linearGradient>

          <linearGradient id={`glass-stroke-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(240,249,255,0.78)" />
            <stop offset="40%" stopColor="rgba(186,230,253,0.42)" />
            <stop offset="100%" stopColor="rgba(224,242,254,0.68)" />
          </linearGradient>

          <linearGradient id={`cork-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="35%" stopColor="#f1f5f9" />
            <stop offset="70%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>

          <linearGradient id={`spec-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.58)" />
            <stop offset="55%" stopColor="rgba(255,255,255,0.12)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.34)" />
          </linearGradient>

          <linearGradient id={`frost-ice-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="45%" stopColor="#1e3a5f" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          {displayBottle.map((colorId, segIdx) => {
            const sw = pickSwatch(colorId);
            return (
              <linearGradient key={`g-${segIdx}`} id={`liq-${uid}-${segIdx}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={sw.bottom} />
                <stop offset="28%" stopColor={sw.mid} />
                <stop offset="68%" stopColor={sw.mid} />
                <stop offset="100%" stopColor={sw.bottom} />
              </linearGradient>
            );
          })}
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="50" cy="204" rx="30" ry="4.5" fill="rgba(2, 6, 23, 0.55)" />

        {/* Back glass fill */}
        <path d={paths.body} fill="rgba(8, 17, 36, 0.42)" />

        {/* Stacked colored liquid segments inside clipped glass interior */}
        <g clipPath={`url(#clip-${uid})`}>
          {displayBottle.map((colorId, segIdx) => {
            const isHidden = Boolean(hiddenSegments && hiddenSegments[segIdx]);
            const sw = pickSwatch(colorId);
            const isTop = segIdx === displayBottle.length - 1;
            const yTop = paths.innerBottom - (segIdx + 1) * unitH;
            // Overlap downward by 1.5px to prevent hairline seams between identical layers
            const h = unitH + (segIdx > 0 ? 1.8 : 6);

            return (
              <g key={`seg-${segIdx}`}>
                <rect
                  x={paths.innerLeft - 2}
                  y={yTop}
                  width={paths.innerRight - paths.innerLeft + 4}
                  height={h}
                  fill={isHidden ? `url(#frost-ice-${uid})` : `url(#liq-${uid}-${segIdx})`}
                />
                {isHidden ? (
                  <>
                    {/* Subtle diagonal crystal frost lines */}
                    <path
                      d={`M${paths.innerLeft + 2} ${yTop + unitH * 0.85} L${paths.innerRight - 6} ${yTop + 4}`}
                      stroke="rgba(186,230,253,0.22)"
                      strokeWidth="1.2"
                    />
                    <text
                      x="50"
                      y={yTop + unitH * 0.56}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="rgba(224,242,254,0.92)"
                      fontSize="16"
                      fontWeight="700"
                      fontFamily="Cinzel, Georgia, serif"
                    >
                      ?
                    </text>
                    <line
                      x1={paths.innerLeft}
                      y1={yTop + 0.5}
                      x2={paths.innerRight}
                      y2={yTop + 0.5}
                      stroke="rgba(186,230,253,0.34)"
                      strokeWidth="1"
                    />
                  </>
                ) : (
                  <>
                    {/* Slight luminous sheen on upper part of each segment */}
                    <rect
                      x={paths.innerLeft + 4}
                      y={yTop + 2}
                      width={11}
                      height={Math.max(4, unitH - 4)}
                      rx={4}
                      fill="rgba(255,255,255,0.16)"
                    />
                    {/* Meniscus top surface ellipse for 3D cylindrical volume */}
                    {isTop && (
                      <g className={isReceiving ? 'animate-meniscus-slosh' : ''}>
                        <ellipse
                          cx="50"
                          cy={yTop + 0.5}
                          rx={(paths.innerRight - paths.innerLeft) * 0.48}
                          ry="5"
                          fill={sw.top}
                          fillOpacity="0.92"
                        />
                        <ellipse
                          cx="50"
                          cy={yTop + 0.5}
                          rx={(paths.innerRight - paths.innerLeft) * 0.34}
                          ry="2.6"
                          fill="rgba(255,255,255,0.45)"
                        />
                      </g>
                    )}
                    {/* Subtle color-blind carved glyph */}
                    {showSymbols && (
                      <text
                        x="50"
                        y={yTop + unitH * 0.58}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="rgba(255,255,255,0.88)"
                        fontSize="13"
                        fontWeight="700"
                        style={{ textShadow: '0 1px 2px rgba(0,0,0,0.45)' }}
                      >
                        {sw.symbol}
                      </text>
                    )}
                    {/* Subtle layer divider line when color differs from one above */}
                    {!isTop && displayBottle[segIdx + 1] !== colorId && (
                      <line
                        x1={paths.innerLeft}
                        y1={yTop + 0.5}
                        x2={paths.innerRight}
                        y2={yTop + 0.5}
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="0.9"
                      />
                    )}
                  </>
                )}
              </g>
            );
          })}

          {/* Micro frost highlight inside glass bottom */}
          <ellipse cx="50" cy="193" rx="28" ry="6" fill="rgba(255,255,255,0.14)" />
        </g>

        {/* Translucent outer glass refraction layer */}
        <path d={paths.body} fill={`url(#glass-body-${uid})`} />

        {/* Vertical specular glass highlights */}
        <path
          d={
            design === 'faceted'
              ? 'M22 52 V172 L30 183'
              : design === 'flagon'
                ? 'M23 72 V166 C23 176 28 182 34 185'
                : 'M27 46 V168 C27 177 32 183 38 186'
          }
          fill="none"
          stroke={`url(#spec-${uid})`}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d={design === 'faceted' ? 'M78 56 V166' : 'M73 50 V164'}
          fill="none"
          stroke="rgba(224,242,254,0.26)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Crisp glass outer border */}
        <path
          d={paths.body}
          fill="none"
          stroke={
            isSelected
              ? '#e0f2fe'
              : isValidTarget
                ? 'rgba(165,243,252,0.8)'
                : `url(#glass-stroke-${uid})`
          }
          strokeWidth={isSelected ? 2.6 : 1.9}
          strokeLinejoin="round"
        />

        {/* Glass bottle mouth rim */}
        <rect
          x={paths.neckLeft - 4}
          y={paths.rimY - 3}
          width={paths.neckRight - paths.neckLeft + 8}
          height="6.5"
          rx="3.2"
          fill="rgba(224,242,254,0.22)"
          stroke={isSelected ? '#f0f9ff' : 'rgba(224,242,254,0.68)'}
          strokeWidth="1.6"
        />

        {/* Crystal stopper seals completed mono-color bottles */}
        {complete && (
          <g className="transition-opacity duration-300">
            <rect
              x={paths.neckLeft + 4}
              y={paths.rimY - 12}
              width={paths.neckRight - paths.neckLeft - 8}
              height="11"
              rx="3"
              fill={`url(#cork-${uid})`}
              stroke="rgba(255,255,255,0.72)"
              strokeWidth="1.1"
            />
            <line
              x1={paths.neckLeft + 11}
              y1={paths.rimY - 9}
              x2={paths.neckRight - 11}
              y2={paths.rimY - 9}
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>
    </div>
  );

  if (staticOnly) {
    return content;
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      onClick={() => onClick?.(index)}
      aria-label={`Bottle ${index + 1}, ${
        bottle.length === 0
          ? 'empty'
          : complete
            ? `completed with ${pickSwatch(bottle[0])?.name || 'color'}`
            : `${bottle.length} of ${capacity} layers, top is ${
                pickSwatch(bottle[bottle.length - 1])?.name || 'color'
              }`
      }`}
      aria-pressed={isSelected}
      className="group relative flex items-center justify-center rounded-2xl p-1 outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80 disabled:opacity-95"
      style={{
        minWidth: Math.max(44, width + 6),
        minHeight: Math.max(44, height + 8),
      }}
    >
      {content}
    </button>
  );
};
