import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { GlassBottle } from '../GlassBottle';
import type { BottleDesignId, LiquidThemeId } from '../../types/game';

interface SplashScreenProps {
  bottleDesign: BottleDesignId;
  liquidTheme: LiquidThemeId;
  onEnter: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  bottleDesign,
  liquidTheme,
  onEnter,
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const pct = Math.min(100, ((now - start) / 1100) * 100);
      setProgress(pct);
      if (pct < 100) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative z-10 flex h-dvh-safe w-full flex-col items-center justify-between px-6 py-10 pt-safe pb-safe">
      <div className="h-4" />

      <div className="flex flex-col items-center text-center">
        {/* Trio of crystalline winter showcase vials */}
        <div className="animate-float-gentle mb-6 flex items-end justify-center gap-3 sm:gap-5">
          <GlassBottle
            bottle={[0, 3, 4, 6]}
            index={0}
            design={bottleDesign}
            liquidTheme={liquidTheme}
            isSelected={false}
            isValidTarget={false}
            isInvalidShake={false}
            isHintSource={false}
            isHintTarget={false}
            showSymbols={false}
            width={58}
            height={118}
            staticOnly
          />
          <GlassBottle
            bottle={[2, 2, 2, 2]}
            index={1}
            design={bottleDesign}
            liquidTheme={liquidTheme}
            isSelected={false}
            isValidTarget={false}
            isInvalidShake={false}
            isHintSource={false}
            isHintTarget={false}
            showSymbols={false}
            width={72}
            height={146}
            staticOnly
          />
          <GlassBottle
            bottle={[1, 5, 7, 3]}
            index={2}
            design={bottleDesign}
            liquidTheme={liquidTheme}
            isSelected={false}
            isValidTarget={false}
            isInvalidShake={false}
            isHintSource={false}
            isHintTarget={false}
            showSymbols={false}
            width={58}
            height={118}
            staticOnly
          />
        </div>

        <h1 className="font-display text-4xl font-semibold tracking-[0.14em] text-white drop-shadow-[0_6px_28px_rgba(56,189,248,0.35)] sm:text-6xl">
          WATER MASTER
        </h1>
        <p className="mt-3 max-w-md text-sm tracking-wide text-cyan-100/80 sm:text-base">
          Winter Edition · 100 Strategic Glass Puzzles
        </p>

        <div className="mt-10 w-56 sm:w-64">
          {progress < 100 ? (
            <div className="flex flex-col items-center gap-2.5">
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/12">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="font-mono text-[11px] text-sky-200/70">
                Preparing puzzles…
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onEnter}
              className="primary-crystal-btn animate-modal-enter flex w-full items-center justify-center gap-2.5 rounded-2xl px-8 py-3.5 text-sm font-semibold tracking-wide text-white"
            >
              <span>Enter</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <p className="text-xs text-slate-300/60">
        Designed for desktop, iOS, and Android
      </p>
    </div>
  );
};
