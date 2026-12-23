import React from 'react';
import { LIQUID_THEMES } from '../data/catalog';
import { GlassBottle } from './GlassBottle';
import type { Bottle, BottleDesignId, LiquidThemeId, PourAnimation, PourStyleId } from '../types/game';

interface PourOverlayProps {
  pour: PourAnimation | null;
  sourceBottle: Bottle;
  design: BottleDesignId;
  liquidTheme: LiquidThemeId;
  pourStyle: PourStyleId;
  showSymbols: boolean;
  colorOffset?: number;
  hiddenSegments?: boolean[];
}

/**
 * Renders the animated floating source bottle tilting over the destination lip
 * with a gravity-inspired SVG liquid stream and landing droplets.
 */
export const PourOverlay: React.FC<PourOverlayProps> = ({
  pour,
  sourceBottle,
  design,
  liquidTheme,
  pourStyle,
  showSymbols,
  colorOffset = 0,
  hiddenSegments,
}) => {
  if (!pour) return null;

  const swatches = LIQUID_THEMES[liquidTheme] || LIQUID_THEMES.glacial;
  const sw = swatches[(pour.color + colorOffset) % swatches.length] || swatches[0];

  const dir = pour.pourRight ? 1 : -1;
  const w = pour.fromRect.width;
  const h = pour.fromRect.height;

  // Target center top lip
  const destCenterX = pour.toRect.x + pour.toRect.width / 2;
  const destLipY = pour.toRect.y + 8;

  // Where the source bottle hovers while pouring
  const hoverOffsetX = -dir * (w * 0.64);
  const hoverCenterX = destCenterX + hoverOffsetX;
  const hoverTopY = destLipY - h * 0.86;

  // Bottle transform per phase
  const isLifted = pour.phase === 'lift' || pour.phase === 'tilt' || pour.phase === 'pour';
  const isTilted = pour.phase === 'tilt' || pour.phase === 'pour';
  const isPouring = pour.phase === 'pour';

  const tx = isLifted ? hoverCenterX - w / 2 : pour.fromRect.x;
  const ty = isLifted ? hoverTopY : pour.fromRect.y;
  const tiltDeg = isTilted ? dir * (pourStyle === 'cascade' ? 66 : 60) : 0;

  // Approximate spout coordinates while tilted directly over destination opening
  const streamStartX = destCenterX - dir * 2;
  const streamStartY = destLipY - h * 0.24;
  const fillFraction = (pour.targetStartCount + pour.count * 0.65) / pour.capacity;
  const streamEndY = pour.toRect.y + pour.toRect.height * (0.9 - fillFraction * 0.64);

  const visibleCount = isPouring
    ? Math.max(0, pour.sourceStartCount - pour.count)
    : pour.phase === 'return'
      ? Math.max(0, pour.sourceStartCount - pour.count)
      : pour.sourceStartCount;

  const streamWidth =
    pourStyle === 'ribbon'
      ? Math.max(6, Math.min(11, w * 0.14))
      : pourStyle === 'cascade'
        ? Math.max(7, Math.min(13, w * 0.16))
        : Math.max(5, Math.min(9.5, w * 0.12));

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {/* Liquid stream & splash droplets */}
      {isPouring && (
        <svg className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <linearGradient id="pour-stream-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={sw.top} />
              <stop offset="55%" stopColor={sw.mid} />
              <stop offset="100%" stopColor={sw.bottom} />
            </linearGradient>
          </defs>
          {/* Outer glow ribbon */}
          <path
            d={`M ${streamStartX} ${streamStartY} Q ${streamStartX + dir * 4} ${(streamStartY + streamEndY) * 0.5} ${destCenterX} ${streamEndY}`}
            fill="none"
            stroke={sw.glow}
            strokeWidth={streamWidth + 6}
            strokeLinecap="round"
            opacity="0.48"
          />
          {/* Core liquid stream */}
          <path
            d={`M ${streamStartX} ${streamStartY} Q ${streamStartX + dir * 3} ${(streamStartY + streamEndY) * 0.5} ${destCenterX} ${streamEndY}`}
            fill="none"
            stroke="url(#pour-stream-grad)"
            strokeWidth={streamWidth}
            strokeLinecap="round"
          />
          {/* Glossy highlight core */}
          <path
            d={`M ${streamStartX - dir * 1} ${streamStartY + 4} Q ${streamStartX + dir * 2} ${(streamStartY + streamEndY) * 0.5} ${destCenterX - 1} ${streamEndY - 2}`}
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth={Math.max(1.8, streamWidth * 0.28)}
            strokeLinecap="round"
          />
          {/* Landing ripple */}
          <ellipse
            cx={destCenterX}
            cy={streamEndY}
            rx={11}
            ry={3.5}
            fill={sw.top}
            opacity="0.88"
          />
          {/* Tiny droplets */}
          <circle cx={destCenterX - 8} cy={streamEndY - 6} r="2.2" fill={sw.top} opacity="0.85" />
          <circle cx={destCenterX + 7} cy={streamEndY - 9} r="1.8" fill="#ffffff" opacity="0.72" />
          <circle cx={destCenterX + 10} cy={streamEndY - 4} r="2" fill={sw.mid} opacity="0.8" />
        </svg>
      )}

      {/* Floating source bottle */}
      <div
        className="absolute left-0 top-0"
        style={{
          transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${tiltDeg}deg)`,
          transformOrigin: '50% 42%',
          transition:
            pour.phase === 'lift'
              ? 'transform 165ms cubic-bezier(0.16, 1, 0.3, 1)'
              : pour.phase === 'tilt'
                ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)'
                : pour.phase === 'return'
                  ? 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)'
                  : 'transform 120ms ease-out',
        }}
      >
        <GlassBottle
          bottle={sourceBottle}
          index={pour.from}
          capacity={pour.capacity}
          design={design}
          liquidTheme={liquidTheme}
          isSelected={false}
          isValidTarget={false}
          isInvalidShake={false}
          isHintSource={false}
          isHintTarget={false}
          showSymbols={showSymbols}
          visibleLengthOverride={visibleCount}
          width={w}
          height={h}
          colorOffset={colorOffset}
          hiddenSegments={hiddenSegments}
          staticOnly
        />
      </div>
    </div>
  );
};
