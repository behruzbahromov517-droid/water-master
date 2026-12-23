import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Calendar, Check, Coins, Flame, Play } from 'lucide-react';
import { getDailyChallenge, getTodayKey } from '../../engine/puzzleEngine';
import type { PlayerSave } from '../../types/game';

interface DailyChallengeScreenProps {
  save: PlayerSave;
  onBack: () => void;
  onPlayDaily: () => void;
}

function getCountdown(): string {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const diff = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const DailyChallengeScreen: React.FC<DailyChallengeScreenProps> = ({
  save,
  onBack,
  onPlayDaily,
}) => {
  const todayKey = getTodayKey();
  const dailyLevel = useMemo(() => getDailyChallenge(todayKey), [todayKey]);
  const completedToday = save.stats.completedDailyDates.includes(todayKey);
  const [countdown, setCountdown] = useState(getCountdown);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Build past 7 days strip
  const weekDays = useMemo(() => {
    const items: { key: string; dayLabel: string; dateNum: number; done: boolean; isToday: boolean }[] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      items.push({
        key,
        dayLabel: d.toLocaleDateString(undefined, { weekday: 'short' }),
        dateNum: d.getDate(),
        done: save.stats.completedDailyDates.includes(key),
        isToday: offset === 0,
      });
    }
    return items;
  }, [save.stats.completedDailyDates]);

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
            Daily Challenge
          </h1>
          <p className="font-mono text-xs text-sky-100/70 tabular-nums">{todayKey}</p>
        </div>
      </header>

      <main className="winter-scroll flex flex-1 items-center justify-center px-4 py-6 sm:px-8">
        <div className="glass-panel w-full max-w-xl rounded-3xl p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-cyan-200/85">
                <Calendar className="h-4 w-4" />
                <span>{dailyLevel.tier} Winter Puzzle</span>
              </div>
              <h2 className="font-display mt-2 text-2xl font-semibold text-white sm:text-3xl">
                Today’s Challenge
              </h2>
              <p className="mt-2 text-sm text-slate-200/80">
                {dailyLevel.totalBottles} bottles · {dailyLevel.colors} colors · Par{' '}
                {dailyLevel.parMoves} moves
              </p>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1.5 font-mono text-sm text-amber-300 tabular-nums">
                <Flame className="h-4 w-4" />
                <span>{save.stats.dailyStreak}</span>
              </div>
              <div className="mt-0.5 text-[11px] text-sky-100/65">Streak</div>
            </div>
          </div>

          {/* 7-day strip */}
          <div className="mt-6 grid grid-cols-7 gap-2 border-y border-white/10 py-5">
            {weekDays.map((d) => (
              <div
                key={d.key}
                className={`flex flex-col items-center justify-center rounded-xl py-2.5 text-center ${
                  d.isToday
                    ? 'bg-cyan-400/20 ring-1 ring-cyan-300/50'
                    : d.done
                      ? 'bg-emerald-500/15'
                      : 'bg-white/4'
                }`}
              >
                <span className="text-[10px] text-sky-100/65">{d.dayLabel}</span>
                <span className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
                  {d.dateNum}
                </span>
                <div className="mt-1 flex h-4 items-center justify-center">
                  {d.done ? (
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <span className="text-[10px] text-slate-500">—</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-sky-100/75">
              <div className="inline-flex items-center gap-1.5 font-mono text-sm text-amber-200">
                <Coins className="h-4 w-4" />
                <span>+90 coins reward</span>
              </div>
              <div className="mt-1 font-mono text-slate-300/70 tabular-nums">
                Next puzzle in {countdown}
              </div>
            </div>

            <button
              type="button"
              onClick={onPlayDaily}
              className="primary-crystal-btn flex min-w-[160px] items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-white"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>{completedToday ? 'Replay Today' : 'Start Challenge'}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
