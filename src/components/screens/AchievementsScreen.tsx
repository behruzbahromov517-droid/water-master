import React from 'react';
import { ArrowLeft, Award, Check, Coins } from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/catalog';
import { getAchievementProgress } from '../../engine/saveSystem';
import type { PlayerSave } from '../../types/game';

interface AchievementsScreenProps {
  save: PlayerSave;
  onBack: () => void;
  onClaim: (id: string) => void;
}

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({
  save,
  onBack,
  onClaim,
}) => {
  const unlockedCount = Object.keys(save.achievements).length;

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
              Achievements
            </h1>
            <p className="font-mono text-xs text-sky-100/70 tabular-nums">
              {unlockedCount}/{ACHIEVEMENTS.length} unlocked
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 font-mono text-sm text-amber-200 tabular-nums">
          <Coins className="h-4 w-4" />
          <span>{save.coins}</span>
        </div>
      </header>

      <main className="winter-scroll flex-1 px-4 py-6 sm:px-8">
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-3 pb-8 sm:grid-cols-2">
          {ACHIEVEMENTS.map((def) => {
            const unlocked = Boolean(save.achievements[def.id]);
            const claimed = Boolean(save.claimedAchievements[def.id]);
            const progress = getAchievementProgress(save, def.id);
            const pct = Math.min(100, (progress / def.target) * 100);

            return (
              <div
                key={def.id}
                className={`glass-surface flex flex-col justify-between rounded-2xl p-5 ${
                  unlocked ? 'border-cyan-300/35' : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      unlocked
                        ? 'bg-cyan-400/20 text-cyan-200'
                        : 'bg-white/6 text-slate-400'
                    }`}
                  >
                    <Award className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-semibold text-white sm:text-base">
                      {def.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300/80">
                      {def.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-sky-100/75 tabular-nums">
                    <span>
                      {progress} / {def.target}
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-200">
                      <Coins className="h-3.5 w-3.5" />+{def.rewardCoins}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-400 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end">
                  {claimed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300">
                      <Check className="h-3.5 w-3.5" />
                      Claimed
                    </span>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => onClaim(def.id)}
                      className="primary-crystal-btn rounded-xl px-4 py-2 text-xs font-semibold text-white"
                    >
                      Claim +{def.rewardCoins}
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">In progress</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};
