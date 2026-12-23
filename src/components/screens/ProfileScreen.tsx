import React, { useState } from 'react';
import { ArrowLeft, Check, Edit3, Star, Trophy, User } from 'lucide-react';
import { computeTotalStars } from '../../engine/saveSystem';
import { formatTime } from '../../engine/puzzleEngine';
import type { PlayerSave } from '../../types/game';

interface ProfileScreenProps {
  save: PlayerSave;
  onBack: () => void;
  onUpdateName: (name: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  save,
  onBack,
  onUpdateName,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(save.playerName);

  const completed = Object.keys(save.levelRecords).length;
  const totalStars = computeTotalStars(save);
  const maxStars = 300;
  const bestRecords = Object.entries(save.levelRecords)
    .map(([id, rec]) => ({ id: Number(id), ...rec }))
    .sort((a, b) => a.bestTimeSec - b.bestTimeSec)
    .slice(0, 5);

  const saveName = () => {
    const clean = draft.trim().slice(0, 22);
    if (clean) onUpdateName(clean);
    setEditing(false);
  };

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
            Player Profile
          </h1>
          <p className="text-xs text-sky-100/70">Lifetime statistics & best times</p>
        </div>
      </header>

      <main className="winter-scroll flex-1 px-4 py-6 sm:px-8">
        <div className="mx-auto flex max-w-3xl flex-col gap-5 pb-10">
          {/* Identity Card */}
          <section className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/35 to-violet-500/35 ring-1 ring-white/20">
                <User className="h-8 w-8 text-cyan-100" />
              </div>
              <div>
                {!editing ? (
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-xl font-semibold text-white">
                      {save.playerName}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(save.playerName);
                        setEditing(true);
                      }}
                      aria-label="Edit player name"
                      className="rounded-lg p-1.5 text-sky-200/70 hover:bg-white/10 hover:text-white"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveName()}
                      maxLength={22}
                      className="rounded-lg border border-cyan-300/45 bg-slate-950/70 px-3 py-1.5 text-sm text-white outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                    <button
                      type="button"
                      onClick={saveName}
                      aria-label="Save name"
                      className="primary-crystal-btn flex h-8 w-8 items-center justify-center rounded-lg text-white"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </div>
                )}
                <p className="mt-1 font-mono text-xs text-sky-100/70 tabular-nums">
                  {completed}% campaign complete · {save.stats.totalVictories} victories
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 font-mono text-sm text-amber-200 tabular-nums">
              <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
              <span>
                {totalStars} / {maxStars}
              </span>
            </div>
          </section>

          {/* Metrics Grid */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Total Victories', value: save.stats.totalVictories },
              {
                label: 'Fastest Solve',
                value:
                  save.stats.fastestSolveSec !== null
                    ? formatTime(save.stats.fastestSolveSec)
                    : '—',
              },
              { label: 'Perfect Solves', value: save.stats.perfectSolves },
              { label: 'Total Moves', value: save.stats.totalMoves },
              { label: 'Endless Best', value: `Stage ${save.stats.endlessBestStage}` },
              { label: 'Hardcore Wins', value: save.stats.hardcoreVictories },
              { label: 'Daily Streak', value: `${save.stats.dailyStreak} d` },
              { label: 'Best Streak', value: `${save.stats.bestDailyStreak} d` },
            ].map((stat) => (
              <div key={stat.label} className="glass-surface rounded-2xl p-4">
                <div className="text-xs text-sky-100/65">{stat.label}</div>
                <div className="mt-1.5 font-mono text-lg font-semibold text-white tabular-nums">
                  {stat.value}
                </div>
              </div>
            ))}
          </section>

          {/* Best Completion Times */}
          <section className="glass-surface rounded-2xl p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <Trophy className="h-4 w-4 text-amber-300" />
              <h2>Fastest Level Records</h2>
            </div>

            {bestRecords.length === 0 ? (
              <p className="py-4 text-sm text-slate-300/70">
                Complete campaign levels to record your fastest times here.
              </p>
            ) : (
              <div className="divide-y divide-white/8">
                {bestRecords.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span className="font-mono font-medium text-white tabular-nums">
                      Level {r.id}
                    </span>
                    <div className="flex items-center gap-4 text-xs text-sky-100/80">
                      <span className="font-mono tabular-nums">{r.bestMoves} moves</span>
                      <span className="font-mono text-cyan-200 tabular-nums">
                        {formatTime(r.bestTimeSec)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
