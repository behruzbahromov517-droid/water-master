import React from 'react';
import {
  ArrowLeft,
  Calendar,
  Flame,
  Infinity as InfinityIcon,
  Layers,
  ShieldAlert,
  Timer,
} from 'lucide-react';
import { MODE_INFO } from '../../data/catalog';
import type { GameMode, PlayerSave } from '../../types/game';

interface GameModesScreenProps {
  save: PlayerSave;
  onBack: () => void;
  onSelectMode: (mode: GameMode) => void;
}

const MODE_ICON: Record<GameMode, React.ReactNode> = {
  CLASSIC: <Layers className="h-5 w-5 text-cyan-200" />,
  TIME: <Timer className="h-5 w-5 text-sky-200" />,
  LIMITED: <Flame className="h-5 w-5 text-amber-200" />,
  DAILY: <Calendar className="h-5 w-5 text-violet-200" />,
  ENDLESS: <InfinityIcon className="h-5 w-5 text-emerald-200" />,
  HARDCORE: <ShieldAlert className="h-5 w-5 text-rose-200" />,
};

export const GameModesScreen: React.FC<GameModesScreenProps> = ({
  save,
  onBack,
  onSelectMode,
}) => {
  return (
    <div className="relative z-10 flex h-dvh-safe w-full flex-col pt-safe pb-safe">
      <header className="flex shrink-0 items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-8">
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
            Game Modes
          </h1>
          <p className="text-xs text-sky-100/70">
            Choose a ruleset tailored to your pace
          </p>
        </div>
      </header>

      <main className="winter-scroll flex-1 px-4 py-6 sm:px-8">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-3">
          {MODE_INFO.map((m) => {
            const extraStat =
              m.id === 'CLASSIC'
                ? `Level ${save.unlockedLevel} of 100`
                : m.id === 'ENDLESS'
                  ? `Best stage: ${save.stats.endlessBestStage}`
                  : m.id === 'HARDCORE'
                    ? `${save.stats.hardcoreVictories} cleared`
                    : m.id === 'DAILY'
                      ? `${save.stats.dailyStreak} day streak`
                      : null;

            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className="glass-button flex flex-col items-start justify-between rounded-2xl p-5 text-left"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/8">
                    {MODE_ICON[m.id]}
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-white">{m.title}</h2>
                  <p className="mt-0.5 text-xs text-cyan-200/80">{m.subtitle}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-200/80">{m.detail}</p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300/65">{m.rules}</p>
                </div>

                <div className="mt-5 flex w-full items-center justify-between border-t border-white/10 pt-3 text-xs">
                  <span className="font-mono text-sky-100/70 tabular-nums">
                    {extraStat || 'Ready to play'}
                  </span>
                  <span className="font-semibold text-cyan-200">Play →</span>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
