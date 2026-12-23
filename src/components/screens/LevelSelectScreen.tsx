import React, { useMemo, useState } from 'react';
import { ArrowLeft, Lock, Star } from 'lucide-react';
import { TIER_LIST } from '../../data/catalog';
import { formatTime } from '../../engine/puzzleEngine';
import type { DifficultyTier, PlayerSave } from '../../types/game';

interface LevelSelectScreenProps {
  save: PlayerSave;
  onBack: () => void;
  onSelectLevel: (levelId: number) => void;
}

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({
  save,
  onBack,
  onSelectLevel,
}) => {
  const [selectedTier, setSelectedTier] = useState<DifficultyTier | 'All'>('All');

  const tiersToShow = useMemo(
    () =>
      selectedTier === 'All'
        ? TIER_LIST
        : TIER_LIST.filter((t) => t.tier === selectedTier),
    [selectedTier]
  );

  const completedTotal = Object.keys(save.levelRecords).length;

  return (
    <div className="relative z-10 flex h-dvh-safe w-full flex-col pt-safe pb-safe">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 py-3.5 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to menu"
            className="glass-button flex h-11 w-11 items-center justify-center rounded-xl text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-display text-lg font-semibold tracking-wider text-white sm:text-xl">
              Level Selection
            </h1>
            <p className="font-mono text-xs text-sky-100/70 tabular-nums">
              {completedTotal}/100 completed · Unlocked to {save.unlockedLevel}
            </p>
          </div>
        </div>
      </header>

      {/* Tier segmented filter bar */}
      <div className="shrink-0 overflow-x-auto border-b border-white/8 px-4 py-3 sm:px-8">
        <div className="flex w-max items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTier('All')}
            className={`min-h-[38px] whitespace-nowrap rounded-lg px-3.5 text-xs font-medium transition-colors ${
              selectedTier === 'All'
                ? 'bg-cyan-400/22 text-white ring-1 ring-cyan-300/45'
                : 'text-sky-100/70 hover:bg-white/6 hover:text-white'
            }`}
          >
            All (100)
          </button>
          {TIER_LIST.map((t) => (
            <button
              key={t.tier}
              type="button"
              onClick={() => setSelectedTier(t.tier)}
              className={`min-h-[38px] whitespace-nowrap rounded-lg px-3.5 text-xs font-medium transition-colors ${
                selectedTier === t.tier
                  ? 'bg-cyan-400/22 text-white ring-1 ring-cyan-300/45'
                  : 'text-sky-100/70 hover:bg-white/6 hover:text-white'
              }`}
            >
              {t.tier}
            </button>
          ))}
        </div>
      </div>

      <main className="winter-scroll flex-1 px-4 py-5 sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-8 pb-8">
          {tiersToShow.map((tierInfo) => {
            const ids: number[] = [];
            for (let i = tierInfo.start; i <= tierInfo.end; i++) ids.push(i);
            const tierCleared = ids.filter((id) => Boolean(save.levelRecords[id])).length;

            return (
              <section key={tierInfo.tier}>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-2">
                  <div className="flex items-baseline gap-2.5">
                    <h2 className="font-display text-base font-semibold tracking-wide text-white sm:text-lg">
                      {tierInfo.tier}
                    </h2>
                    <span className="text-xs text-sky-100/65">
                      Levels {tierInfo.start}–{tierInfo.end} · {tierInfo.summary}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-cyan-200/80 tabular-nums">
                    {tierCleared}/10
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-5 md:grid-cols-10 sm:gap-3">
                  {ids.map((id) => {
                    const unlocked = id <= save.unlockedLevel;
                    const rec = save.levelRecords[id];
                    const isCurrent = id === save.unlockedLevel && !rec;

                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onSelectLevel(id)}
                        aria-label={
                          unlocked
                            ? `Level ${id}${rec ? `, ${rec.stars} stars` : ''}`
                            : `Level ${id}, locked`
                        }
                        className={`relative flex min-h-[68px] flex-col items-center justify-center rounded-2xl p-2 transition-all sm:min-h-[76px] ${
                          !unlocked
                            ? 'border border-white/8 bg-slate-950/40 text-slate-500'
                            : isCurrent
                              ? 'primary-crystal-btn text-white'
                              : rec
                                ? 'glass-surface border-cyan-300/30 text-white hover:border-cyan-200/60 hover:bg-sky-900/40'
                                : 'glass-button text-sky-100'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <span className="font-mono text-sm font-semibold tabular-nums sm:text-base">
                              {id}
                            </span>
                            {rec ? (
                              <div className="mt-1 flex items-center gap-0.5">
                                {[1, 2, 3].map((s) => (
                                  <Star
                                    key={s}
                                    className={`h-2.5 w-2.5 sm:h-3 sm:w-3 ${
                                      s <= rec.stars
                                        ? 'fill-amber-300 text-amber-300'
                                        : 'text-white/25'
                                    }`}
                                  />
                                ))}
                              </div>
                            ) : (
                              <span className="mt-1 font-mono text-[10px] text-sky-100/75">
                                {isCurrent ? 'Next' : 'Play'}
                              </span>
                            )}
                            {rec && (
                              <span className="mt-0.5 hidden font-mono text-[9px] text-sky-100/60 sm:block tabular-nums">
                                {formatTime(rec.bestTimeSec)}
                              </span>
                            )}
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5 text-slate-500/80" />
                            <span className="mt-1 font-mono text-[11px] tabular-nums">{id}</span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
};
