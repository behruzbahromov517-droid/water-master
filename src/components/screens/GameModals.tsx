import React from 'react';
import {
  ArrowRight,
  Coins,
  Home,
  Music,
  Play,
  Plus,
  RotateCcw,
  Star,
  Undo2,
  Volume2,
} from 'lucide-react';
import { formatTime } from '../../engine/puzzleEngine';
import type { AudioSettings, GameMode } from '../../types/game';

/* ================= PAUSE MODAL ================= */
interface PauseModalProps {
  settings: AudioSettings;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
  onToggleSetting: (key: 'sfxEnabled' | 'musicEnabled' | 'vibrationEnabled') => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  settings,
  onResume,
  onRestart,
  onExit,
  onToggleSetting,
}) => (
  <div
    className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-label="Game paused"
  >
    <div className="glass-panel animate-modal-enter w-full max-w-sm rounded-3xl p-6 text-center">
      <h2 className="font-display text-2xl font-semibold tracking-wider text-white">Paused</h2>
      <p className="mt-1 text-xs text-sky-100/70">Take a quiet breath — your progress is held.</p>

      <div className="mt-6 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onToggleSetting('sfxEnabled')}
          className={`flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-medium transition ${
            settings.sfxEnabled
              ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-300/40'
              : 'bg-white/6 text-slate-400'
          }`}
        >
          <Volume2 className="h-4 w-4" />
          SFX {settings.sfxEnabled ? 'On' : 'Off'}
        </button>
        <button
          type="button"
          onClick={() => onToggleSetting('musicEnabled')}
          className={`flex h-11 items-center justify-center gap-2 rounded-xl text-xs font-medium transition ${
            settings.musicEnabled
              ? 'bg-violet-500/20 text-violet-100 ring-1 ring-violet-300/40'
              : 'bg-white/6 text-slate-400'
          }`}
        >
          <Music className="h-4 w-4" />
          Music {settings.musicEnabled ? 'On' : 'Off'}
        </button>
      </div>

      <div className="mt-5 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onResume}
          className="primary-crystal-btn flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white"
        >
          <Play className="h-4 w-4 fill-white" />
          Resume
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="glass-button flex h-11 items-center justify-center gap-2 rounded-2xl text-sm font-medium text-sky-100"
        >
          <RotateCcw className="h-4 w-4" />
          Restart Level
        </button>
        <button
          type="button"
          onClick={onExit}
          className="glass-button flex h-11 items-center justify-center gap-2 rounded-2xl text-sm font-medium text-slate-300"
        >
          <Home className="h-4 w-4" />
          Main Menu
        </button>
      </div>
    </div>
  </div>
);

/* ================= VICTORY MODAL ================= */
interface VictoryModalProps {
  mode: GameMode;
  levelLabel: string;
  stars: number;
  coinsEarned: number;
  moves: number;
  parMoves: number;
  elapsedSec: number;
  newlyUnlockedCount: number;
  hasNext: boolean;
  nextChallengeHint?: string;
  onNext: () => void;
  onReplay: () => void;
  onMenu: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  mode,
  levelLabel,
  stars,
  coinsEarned,
  moves,
  parMoves,
  elapsedSec,
  newlyUnlockedCount,
  hasNext,
  nextChallengeHint,
  onNext,
  onReplay,
  onMenu,
}) => (
  <div
    className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-label="Victory"
  >
    <div className="glass-panel animate-modal-enter w-full max-w-sm rounded-3xl p-6 text-center sm:p-7">
      <p className="text-xs font-medium tracking-[0.18em] text-cyan-200/85 uppercase">
        {levelLabel} Cleared
      </p>
      <h2 className="font-display mt-1.5 text-3xl font-semibold tracking-wide text-white">
        Victory
      </h2>

      {/* Earned Stars */}
      <div className="mt-5 flex items-center justify-center gap-3">
        {[1, 2, 3].map((s) => (
          <Star
            key={s}
            className={`h-9 w-9 transition-all ${
              s <= stars
                ? 'fill-amber-300 text-amber-200 drop-shadow-[0_0_14px_rgba(252,211,77,0.65)]'
                : 'text-white/20'
            }`}
          />
        ))}
      </div>

      {/* Results breakdown */}
      <div className="mt-6 grid grid-cols-3 gap-2 border-y border-white/10 py-4 text-center">
        <div>
          <div className="text-[11px] text-sky-100/65">Time</div>
          <div className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
            {formatTime(elapsedSec)}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-sky-100/65">Moves</div>
          <div className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
            {moves} / {parMoves}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-sky-100/65">Reward</div>
          <div className="mt-1 inline-flex items-center gap-1 font-mono text-sm font-semibold text-amber-200 tabular-nums">
            <Coins className="h-3.5 w-3.5" />+{coinsEarned}
          </div>
        </div>
      </div>

      {newlyUnlockedCount > 0 && (
        <p className="mt-3 text-xs font-medium text-cyan-200">
          {newlyUnlockedCount} new achievement{newlyUnlockedCount > 1 ? 's' : ''} unlocked!
        </p>
      )}

      {hasNext && nextChallengeHint && (
        <p className="mt-2 font-mono text-[11px] text-sky-200/75 tabular-nums">
          Next: {nextChallengeHint}
        </p>
      )}

      <div className="mt-5 flex flex-col gap-2.5">
        {hasNext && (
          <button
            type="button"
            onClick={onNext}
            className="primary-crystal-btn flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white"
          >
            <span>{mode === 'ENDLESS' ? 'Next Stage' : 'Next Level'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onReplay}
            className="glass-button flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl text-xs font-medium text-sky-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="glass-button flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl text-xs font-medium text-slate-300"
          >
            <Home className="h-3.5 w-3.5" />
            Menu
          </button>
        </div>
      </div>
    </div>
  </div>
);

/* ================= GAME OVER MODAL ================= */
interface GameOverModalProps {
  reason: 'TIME' | 'MOVES' | 'STUCK';
  canUndo: boolean;
  canAddBottle: boolean;
  extraBottleCost: number;
  coins: number;
  onUndo: () => void;
  onAddBottle: () => void;
  onRestart: () => void;
  onMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  reason,
  canUndo,
  canAddBottle,
  extraBottleCost,
  coins,
  onUndo,
  onAddBottle,
  onRestart,
  onMenu,
}) => {
  const title =
    reason === 'TIME'
      ? 'Time Expired'
      : reason === 'MOVES'
        ? 'Out of Moves'
        : 'No Moves Left';
  const desc =
    reason === 'TIME'
      ? 'The alpine timer reached zero before all colors were sorted.'
      : reason === 'MOVES'
        ? 'You reached the move budget for this puzzle. Try a tighter plan.'
        : 'No legal pours remain on the board. Undo a step or add an extra bottle.';

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="glass-panel animate-modal-enter w-full max-w-sm rounded-3xl p-6 text-center">
        <p className="text-xs font-medium tracking-[0.18em] text-rose-300/85 uppercase">
          Round Ended
        </p>
        <h2 className="font-display mt-1.5 text-2xl font-semibold text-white">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300/85">{desc}</p>

        <div className="mt-6 flex flex-col gap-2.5">
          {reason === 'STUCK' && canAddBottle && (
            <button
              type="button"
              disabled={coins < extraBottleCost}
              onClick={onAddBottle}
              className="primary-crystal-btn flex h-11 items-center justify-center gap-2 rounded-2xl text-xs font-semibold text-white disabled:opacity-45"
            >
              <Plus className="h-4 w-4" />
              Add Extra Bottle ({extraBottleCost} coins)
            </button>
          )}
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="glass-button flex h-11 items-center justify-center gap-2 rounded-2xl text-sm font-medium text-cyan-100"
            >
              <Undo2 className="h-4 w-4" />
              Undo Last Move
            </button>
          )}
          <button
            type="button"
            onClick={onRestart}
            className="primary-crystal-btn flex h-12 items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Try Again
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="glass-button flex h-11 items-center justify-center gap-2 rounded-2xl text-sm font-medium text-slate-300"
          >
            <Home className="h-4 w-4" />
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
