import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  FastForward,
  Lightbulb,
  Pause,
  Plus,
  RotateCcw,
  Timer,
  Undo2,
} from 'lucide-react';
import { BOTTLE_CAPACITY, TOOL_COSTS } from '../../data/catalog';
import { audioEngine } from '../../engine/audioEngine';
import {
  applyMove,
  canPour,
  cloneBottles,
  cloneMask,
  countHiddenSegments,
  formatTime,
  getBestHint,
  getLevel,
  getPourCount,
  hasAnyLegalMove,
  isBottleComplete,
  isSolved,
  revealTopSegments,
} from '../../engine/puzzleEngine';
import { CelebrationBurst } from '../CelebrationBurst';
import { GlassBottle } from '../GlassBottle';
import { PourOverlay } from '../PourOverlay';
import { GameOverModal, PauseModal, VictoryModal } from './GameModals';
import type {
  Bottle,
  GameMode,
  LevelDef,
  Move,
  PlayerSave,
  PourAnimation,
} from '../../types/game';

interface GameplayScreenProps {
  mode: GameMode;
  level: LevelDef;
  save: PlayerSave;
  hasNext: boolean;
  onExit: () => void;
  onNext: () => void;
  onSkipLevel: () => void;
  onSpendCoins: (amount: number) => boolean;
  onToggleSetting: (key: 'sfxEnabled' | 'musicEnabled' | 'vibrationEnabled') => void;
  onVictory: (payload: {
    stars: number;
    coinsEarned: number;
    moves: number;
    elapsedSec: number;
    usedAssist: boolean;
  }) => number;
  onTrackHintUsed: () => void;
  onTrackExtraBottleUsed: () => void;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  mode,
  level,
  save,
  hasNext,
  onExit,
  onNext,
  onSkipLevel,
  onSpendCoins,
  onToggleSetting,
  onVictory,
  onTrackHintUsed,
  onTrackExtraBottleUsed,
}) => {
  const [bottles, setBottles] = useState<Bottle[]>(() => cloneBottles(level.initialBottles));
  const [hiddenMask, setHiddenMask] = useState<boolean[][]>(() =>
    revealTopSegments(level.initialBottles, cloneMask(level.hiddenMask))
  );
  const [history, setHistory] = useState<{ bottles: Bottle[]; mask: boolean[][] }[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [paused, setPaused] = useState(false);
  const [extraBottleAdded, setExtraBottleAdded] = useState(false);
  const [usedAssist, setUsedAssist] = useState(false);
  const [hint, setHint] = useState<Move | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [invalidIdx, setInvalidIdx] = useState<number | null>(null);
  const [receivingIdx, setReceivingIdx] = useState<number | null>(null);
  const [completedFlashIdx, setCompletedFlashIdx] = useState<number | null>(null);
  const [pourAnim, setPourAnim] = useState<PourAnimation | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);
  const [hardcoreUndosLeft, setHardcoreUndosLeft] = useState(1);

  const [victoryData, setVictoryData] = useState<{
    stars: number;
    coinsEarned: number;
    newlyUnlockedCount: number;
  } | null>(null);
  const [gameOverReason, setGameOverReason] = useState<'TIME' | 'MOVES' | 'STUCK' | null>(null);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const bottleRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const timersRef = useRef<number[]>([]);
  const [boardSize, setBoardSize] = useState<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth : 390,
    height: typeof window !== 'undefined' ? window.innerHeight * 0.62 : 480,
  });

  const isHardcore = mode === 'HARDCORE';
  const isTimeMode = mode === 'TIME';
  const isLimitedMode = mode === 'LIMITED';
  const colorOffset = mode === 'DAILY' ? new Date().getDate() % 12 : level.id > 0 ? ((level.id - 1) * 3) % 12 : 0;
  const timeRemaining = Math.max(0, level.timeLimitSec - elapsedSec);
  const movesRemaining = Math.max(0, level.limitedMoveBudget - moves);

  const clearScheduled = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  // Reset cleanly whenever level or mode changes
  useEffect(() => {
    clearScheduled();
    setBottles(cloneBottles(level.initialBottles));
    setHiddenMask(revealTopSegments(level.initialBottles, cloneMask(level.hiddenMask)));
    setHistory([]);
    setSelected(null);
    setMoves(0);
    setElapsedSec(0);
    setPaused(false);
    setExtraBottleAdded(false);
    setUsedAssist(false);
    setHint(null);
    setPourAnim(null);
    setVictoryData(null);
    setGameOverReason(null);
    setShowSkipConfirm(false);
    setHardcoreUndosLeft(1);
    return clearScheduled;
  }, [level, mode]);

  // Measure available bottle arena dynamically for all phones & desktops
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const measure = () => {
      setBoardSize({ width: el.clientWidth, height: el.clientHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('orientationchange', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('orientationchange', measure);
    };
  }, []);

  // Game clock
  useEffect(() => {
    if (paused || victoryData || gameOverReason) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [paused, victoryData, gameOverReason]);

  // Trigger time-out loss
  useEffect(() => {
    if (isTimeMode && !victoryData && !gameOverReason && elapsedSec >= level.timeLimitSec) {
      setGameOverReason('TIME');
      audioEngine.playInvalid();
    }
  }, [isTimeMode, elapsedSec, level.timeLimitSec, victoryData, gameOverReason]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    const t = window.setTimeout(() => setToast(null), 2100);
    timersRef.current.push(t);
  }, []);

  // Calculate optimal balanced rows & bottle dimensions for 3–15 bottles across 320px–1920px
  const layout = useMemo(() => {
    const total = bottles.length;
    const availW = Math.max(280, boardSize.width - 20);
    const availH = Math.max(240, boardSize.height - 28);
    const narrow = availW < 460;

    let rowCounts: number[] = [];
    if (total <= 4) {
      rowCounts = [total];
    } else if (total <= 6) {
      if (availW >= 540) rowCounts = [total];
      else rowCounts = [Math.ceil(total / 2), Math.floor(total / 2)];
    } else if (total <= 8) {
      if (availW >= 820) rowCounts = [total];
      else rowCounts = [Math.ceil(total / 2), Math.floor(total / 2)];
    } else if (total <= 12) {
      rowCounts = [Math.ceil(total / 2), Math.floor(total / 2)];
    } else {
      // 13-15 bottles (Legendary + optional Extra Bottle)
      if (narrow && availW < 400) {
        const r1 = Math.ceil(total / 3);
        const r2 = Math.ceil((total - r1) / 2);
        const r3 = total - r1 - r2;
        rowCounts = [r1, r2, r3];
      } else {
        rowCounts = [Math.ceil(total / 2), Math.floor(total / 2)];
      }
    }

    const maxCols = Math.max(...rowCounts);
    const rows = rowCounts.length;
    const gapX = maxCols >= 7 ? (narrow ? 4 : 12) : narrow ? 10 : 18;
    const gapY = rows >= 3 ? 16 : rows === 2 ? (availH < 440 ? 22 : 34) : 0;

    const maxBottleWByWidth = (availW - gapX * (maxCols - 1)) / maxCols - 6;
    const maxBottleHByHeight = (availH - gapY * (rows - 1) - 18) / rows - 8;
    const maxBottleWByHeight = maxBottleHByHeight / 2.02;

    const rawW = Math.min(maxBottleWByWidth, maxBottleWByHeight, 84);
    const bottleW = Math.max(38, Math.floor(rawW));
    const bottleH = Math.floor(bottleW * 2.02);

    const rowSlices: { idx: number; bottle: Bottle }[][] = [];
    let cursor = 0;
    for (const c of rowCounts) {
      const slice: { idx: number; bottle: Bottle }[] = [];
      for (let i = 0; i < c; i++) {
        slice.push({ idx: cursor, bottle: bottles[cursor] });
        cursor++;
      }
      rowSlices.push(slice);
    }

    return { rowSlices, bottleW, bottleH, gapX, gapY };
  }, [bottles, boardSize]);

  const handleRestart = useCallback(() => {
    clearScheduled();
    audioEngine.playClick();
    setBottles(cloneBottles(level.initialBottles));
    setHiddenMask(revealTopSegments(level.initialBottles, cloneMask(level.hiddenMask)));
    setHistory([]);
    setSelected(null);
    setMoves(0);
    setElapsedSec(0);
    setPaused(false);
    setExtraBottleAdded(false);
    setUsedAssist(false);
    setHint(null);
    setPourAnim(null);
    setVictoryData(null);
    setGameOverReason(null);
    setHardcoreUndosLeft(1);
  }, [level]);

  const handleUndo = useCallback(() => {
    if (pourAnim || history.length === 0 || victoryData) return;
    if (isHardcore && hardcoreUndosLeft <= 0) {
      showToast('No undos left in Hardcore mode');
      audioEngine.playInvalid();
      return;
    }
    audioEngine.playClick();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setBottles(cloneBottles(prev.bottles));
    setHiddenMask(cloneMask(prev.mask));
    setSelected(null);
    setHint(null);
    setGameOverReason(null);
    if (isHardcore) setHardcoreUndosLeft((n) => Math.max(0, n - 1));
  }, [pourAnim, history, victoryData, isHardcore, hardcoreUndosLeft, showToast]);

  const handleHint = useCallback(() => {
    if (isHardcore) {
      showToast('Hints are disabled in Hardcore mode');
      audioEngine.playInvalid();
      return;
    }
    if (pourAnim || victoryData || gameOverReason) return;

    const best = getBestHint(bottles, BOTTLE_CAPACITY);
    if (!best) {
      showToast('No helpful move — try Undo or Extra Bottle');
      audioEngine.playInvalid();
      return;
    }

    if (!onSpendCoins(TOOL_COSTS.HINT)) {
      showToast(`Need ${TOOL_COSTS.HINT} coins for a hint`);
      audioEngine.playInvalid();
      return;
    }

    audioEngine.playSelect();
    setUsedAssist(true);
    setSelected(null);
    setHint(best);
    onTrackHintUsed();
    showToast(`Hint: Pour Bottle ${best.from + 1} → Bottle ${best.to + 1}`);
  }, [isHardcore, pourAnim, victoryData, gameOverReason, bottles, onSpendCoins, onTrackHintUsed, showToast]);

  const handleAddExtraBottle = useCallback(() => {
    if (isHardcore) {
      showToast('Extra bottle disabled in Hardcore mode');
      audioEngine.playInvalid();
      return;
    }
    if (extraBottleAdded) {
      showToast('Already added for this puzzle');
      return;
    }
    if (pourAnim || victoryData) return;

    if (!onSpendCoins(TOOL_COSTS.EXTRA_BOTTLE)) {
      showToast(`Need ${TOOL_COSTS.EXTRA_BOTTLE} coins for an extra bottle`);
      audioEngine.playInvalid();
      return;
    }

    audioEngine.playBottleComplete();
    setUsedAssist(true);
    setExtraBottleAdded(true);
    setGameOverReason(null);
    setBottles((prev) => [...prev, []]);
    setHiddenMask((prev) => [...prev, []]);
    setHint(null);
    onTrackExtraBottleUsed();
    showToast('Added 1 temporary empty bottle');
  }, [isHardcore, extraBottleAdded, pourAnim, victoryData, onSpendCoins, onTrackExtraBottleUsed, showToast]);

  const handleBottleTap = useCallback(
    (idx: number) => {
      if (paused || pourAnim || victoryData || gameOverReason) return;
      audioEngine.unlock();

      if (selected === null) {
        if (bottles[idx].length === 0) {
          audioEngine.playInvalid();
          return;
        }
        if (isBottleComplete(bottles[idx], BOTTLE_CAPACITY)) {
          setInvalidIdx(idx);
          const t = window.setTimeout(() => setInvalidIdx(null), 180);
          timersRef.current.push(t);
          audioEngine.playInvalid();
          return;
        }
        audioEngine.playSelect();
        setSelected(idx);
        return;
      }

      if (selected === idx) {
        audioEngine.playClick();
        setSelected(null);
        return;
      }

      // Check pour legality
      if (!canPour(bottles, selected, idx, BOTTLE_CAPACITY)) {
        // Smart QoL: if destination has liquid and isn't complete, smoothly switch selection if tapped color differs
        setInvalidIdx(idx);
        const t = window.setTimeout(() => setInvalidIdx(null), 180);
        timersRef.current.push(t);
        audioEngine.playInvalid();
        if (bottles[idx].length > 0 && !isBottleComplete(bottles[idx], BOTTLE_CAPACITY)) {
          setSelected(idx);
        } else {
          setSelected(null);
        }
        return;
      }

      // Execute animated pour!
      const from = selected;
      const to = idx;
      const count = getPourCount(bottles, from, to, BOTTLE_CAPACITY);
      const color = bottles[from][bottles[from].length - 1];
      const nextBottles = applyMove(bottles, from, to, BOTTLE_CAPACITY);
      const nextMask = revealTopSegments(nextBottles, hiddenMask);
      const revealedNow = countHiddenSegments(hiddenMask) - countHiddenSegments(nextMask);
      const targetStartCount = bottles[to].length;
      const sourceStartCount = bottles[from].length;
      const didCompleteTarget = isBottleComplete(nextBottles[to], BOTTLE_CAPACITY);

      const fromEl = bottleRefs.current.get(from);
      const toEl = bottleRefs.current.get(to);
      const fRect = fromEl?.getBoundingClientRect();
      const tRect = toEl?.getBoundingClientRect();

      setHistory((prev) => [...prev, { bottles: cloneBottles(bottles), mask: cloneMask(hiddenMask) }]);
      setSelected(null);
      setHint(null);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const finishMove = () => {
        setBottles(nextBottles);
        setHiddenMask(nextMask);
        setPourAnim(null);
        setReceivingIdx(to);
        timersRef.current.push(window.setTimeout(() => setReceivingIdx(null), 420));

        if (revealedNow > 0 && !didCompleteTarget) {
          showToast(`Revealed ${revealedNow} frosted layer${revealedNow > 1 ? 's' : ''}`);
        }

        if (didCompleteTarget) {
          setCompletedFlashIdx(to);
          audioEngine.playBottleComplete();
          timersRef.current.push(window.setTimeout(() => setCompletedFlashIdx(null), 560));
        }

        if (isSolved(nextBottles, BOTTLE_CAPACITY)) {
          audioEngine.playVictory();
          setBurstKey((k) => k + 1);
          const ratio = nextMoves / Math.max(1, level.parMoves);
          const stars = !usedAssist && ratio <= 1.25 ? 3 : ratio <= 1.75 ? 2 : 1;
          const tierBonus = Math.round(level.colors * 6);
          const baseCoins = mode === 'DAILY' ? 90 : mode === 'HARDCORE' ? 75 : 25 + tierBonus;
          const coinsEarned = baseCoins + stars * 10;
          const newlyUnlockedCount = onVictory({
            stars,
            coinsEarned,
            moves: nextMoves,
            elapsedSec,
            usedAssist,
          });
          timersRef.current.push(
            window.setTimeout(() => {
              setVictoryData({ stars, coinsEarned, newlyUnlockedCount });
            }, 420)
          );
          return;
        }

        if (isLimitedMode && nextMoves >= level.limitedMoveBudget) {
          setGameOverReason('MOVES');
          audioEngine.playInvalid();
          return;
        }

        if (!hasAnyLegalMove(nextBottles, BOTTLE_CAPACITY)) {
          setGameOverReason('STUCK');
          audioEngine.playInvalid();
        }
      };

      if (fRect && tRect) {
        const pourRight = tRect.left >= fRect.left;
        const speedScale = save.equipped.pour === 'cascade' ? 0.82 : 1;
        setPourAnim({
          from,
          to,
          color,
          count,
          fromRect: { x: fRect.left, y: fRect.top, width: fRect.width, height: fRect.height },
          toRect: { x: tRect.left, y: tRect.top, width: tRect.width, height: tRect.height },
          pourRight,
          phase: 'lift',
          targetStartCount,
          sourceStartCount,
          capacity: BOTTLE_CAPACITY,
        });

        timersRef.current.push(
          window.setTimeout(() => {
            setPourAnim((p) => (p ? { ...p, phase: 'tilt' } : null));
          }, Math.round(145 * speedScale))
        );
        timersRef.current.push(
          window.setTimeout(() => {
            setPourAnim((p) => (p ? { ...p, phase: 'pour' } : null));
            audioEngine.playPour(count, (targetStartCount + count) / BOTTLE_CAPACITY);
            setBottles((cur) => {
              const copy = cloneBottles(cur);
              for (let i = 0; i < count; i++) {
                copy[to].push(color);
              }
              return copy;
            });
          }, Math.round(255 * speedScale))
        );
        timersRef.current.push(
          window.setTimeout(() => {
            setPourAnim((p) => (p ? { ...p, phase: 'return' } : null));
          }, Math.round((460 + count * 45) * speedScale))
        );
        timersRef.current.push(
          window.setTimeout(() => {
            finishMove();
          }, Math.round((630 + count * 45) * speedScale))
        );
      } else {
        audioEngine.playPour(count, (targetStartCount + count) / BOTTLE_CAPACITY);
        finishMove();
      }
    },
    [
      paused,
      pourAnim,
      victoryData,
      gameOverReason,
      selected,
      bottles,
      moves,
      level,
      mode,
      elapsedSec,
      usedAssist,
      isLimitedMode,
      save.equipped.pour,
      onVictory,
    ]
  );

  // Desktop keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (victoryData || gameOverReason) return;
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        setPaused((p) => !p);
      } else if (e.key.toLowerCase() === 'z' && !paused) {
        handleUndo();
      } else if (e.key.toLowerCase() === 'r' && !paused) {
        handleRestart();
      } else if (e.key.toLowerCase() === 'h' && !paused) {
        handleHint();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, victoryData, gameOverReason, handleUndo, handleRestart, handleHint]);

  const levelLabel =
    mode === 'DAILY'
      ? 'Daily Challenge'
      : mode === 'ENDLESS'
        ? `Endless Stage ${level.id}`
        : mode === 'HARDCORE'
          ? `Hardcore L${level.id}`
          : mode === 'TIME'
            ? `Time L${level.id}`
            : mode === 'LIMITED'
              ? `Moves L${level.id}`
              : `Level ${level.id}`;

  const canSkip = mode === 'CLASSIC' && hasNext && !victoryData;

  return (
    <div className="relative z-10 flex h-dvh-safe w-full flex-col justify-between pt-safe pb-safe">
      {/* Unobtrusive Top HUD */}
      <header className="flex shrink-0 items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            aria-label="Back"
            className="glass-button flex h-11 w-11 items-center justify-center rounded-xl text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-display text-sm font-semibold tracking-wider text-white sm:text-base">
              {levelLabel}
            </h1>
            <div className="flex items-center gap-2 font-mono text-[11px] text-sky-100/75 tabular-nums">
              <span>{level.tier}</span>
              <span aria-hidden="true">·</span>
              <span>{level.colors}c</span>
              {countHiddenSegments(hiddenMask) > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-cyan-200">{countHiddenSegments(hiddenMask)} ice</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-amber-200">
                <Coins className="h-3 w-3" />
                {save.coins}
              </span>
            </div>
          </div>
        </div>

        {/* Center/Right Compact Metrics */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-950/42 px-3 py-2 text-xs ring-1 ring-white/10">
            <span
              className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                isTimeMode && timeRemaining <= 20 ? 'font-semibold text-rose-300' : 'text-cyan-100'
              }`}
            >
              <Timer className="h-3.5 w-3.5" />
              {formatTime(isTimeMode ? timeRemaining : elapsedSec)}
            </span>
            <span aria-hidden="true" className="text-white/20">
              |
            </span>
            <span
              className={`font-mono tabular-nums ${
                isLimitedMode && movesRemaining <= 4 ? 'font-semibold text-amber-300' : 'text-white'
              }`}
            >
              {isLimitedMode ? `${movesRemaining} left` : `${moves} mv`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setPaused(true)}
            aria-label="Pause"
            className="glass-button flex h-11 w-11 items-center justify-center rounded-xl text-white"
          >
            <Pause className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* Main Bottle Arena */}
      <main
        ref={boardRef}
        className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-2 py-2 sm:px-6"
      >
        <div
          className="flex flex-col items-center justify-center"
          style={{ gap: layout.gapY }}
        >
          {layout.rowSlices.map((row, rIdx) => (
            <div
              key={`row-${rIdx}`}
              className="flex items-end justify-center"
              style={{ gap: layout.gapX }}
            >
              {row.map(({ idx, bottle }) => {
                const isSrc = pourAnim?.from === idx;
                const isValidTarget =
                  selected !== null &&
                  selected !== idx &&
                  canPour(bottles, selected, idx, BOTTLE_CAPACITY);

                return (
                  <GlassBottle
                    key={`bottle-${idx}`}
                    bottle={bottle}
                    index={idx}
                    capacity={BOTTLE_CAPACITY}
                    design={save.equipped.bottle}
                    liquidTheme={save.equipped.liquid}
                    isSelected={selected === idx}
                    isValidTarget={isValidTarget}
                    isInvalidShake={invalidIdx === idx}
                    isHintSource={hint?.from === idx}
                    isHintTarget={hint?.to === idx}
                    isHiddenForPour={isSrc && pourAnim.phase !== 'return'}
                    isReceiving={receivingIdx === idx}
                    isJustCompleted={completedFlashIdx === idx}
                    showSymbols={save.settings.colorBlindSymbols}
                    width={layout.bottleW}
                    height={layout.bottleH}
                    colorOffset={colorOffset}
                    hiddenSegments={hiddenMask[idx]}
                    onClick={handleBottleTap}
                    disabled={Boolean(pourAnim) || Boolean(victoryData)}
                    buttonRef={(el) => {
                      if (el) bottleRefs.current.set(idx, el);
                      else bottleRefs.current.delete(idx);
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Transient status toast */}
        {toast && (
          <div className="animate-fade-in pointer-events-none fixed bottom-24 left-1/2 z-40 max-w-[90vw] -translate-x-1/2 truncate rounded-xl bg-slate-900/92 px-4 py-2 text-xs font-medium text-cyan-100 ring-1 ring-cyan-300/35">
            {toast}
          </div>
        )}
      </main>

      {/* Natural Thumb Zone Bottom Action Dock */}
      <footer className="shrink-0 px-3 pb-3 pt-1 sm:px-6 sm:pb-5">
        <div className="mx-auto flex max-w-xl items-center justify-center gap-2 sm:gap-3">
          <button
            type="button"
            disabled={history.length === 0 || (isHardcore && hardcoreUndosLeft <= 0) || Boolean(pourAnim)}
            onClick={handleUndo}
            className="glass-button flex min-h-[54px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-2 text-sky-100 disabled:opacity-40"
          >
            <Undo2 className="h-4.5 w-4.5" />
            <span className="text-[11px] font-medium">
              {isHardcore ? `Undo (${hardcoreUndosLeft})` : 'Undo'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="glass-button flex min-h-[54px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-2 text-sky-100"
          >
            <RotateCcw className="h-4.5 w-4.5" />
            <span className="text-[11px] font-medium">Restart</span>
          </button>

          <button
            type="button"
            disabled={isHardcore || Boolean(pourAnim)}
            onClick={handleHint}
            className="glass-button flex min-h-[54px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-2 text-cyan-100 disabled:opacity-40"
          >
            <Lightbulb className="h-4.5 w-4.5 text-amber-200" />
            <span className="text-[11px] font-medium">
              Hint{!isHardcore ? ` · ${TOOL_COSTS.HINT}` : ''}
            </span>
          </button>

          <button
            type="button"
            disabled={isHardcore || extraBottleAdded || Boolean(pourAnim)}
            onClick={handleAddExtraBottle}
            className="glass-button flex min-h-[54px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-2 text-cyan-100 disabled:opacity-40"
          >
            <Plus className="h-4.5 w-4.5 text-cyan-200" />
            <span className="text-[11px] font-medium">
              {extraBottleAdded ? 'Added' : `+Bottle${!isHardcore ? ` · ${TOOL_COSTS.EXTRA_BOTTLE}` : ''}`}
            </span>
          </button>

          {canSkip && (
            <button
              type="button"
              onClick={() => setShowSkipConfirm(true)}
              className="glass-button flex min-h-[54px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-2 text-violet-100"
            >
              <FastForward className="h-4.5 w-4.5" />
              <span className="text-[11px] font-medium">Skip · {TOOL_COSTS.SKIP_LEVEL}</span>
            </button>
          )}
        </div>
      </footer>

      {/* Realistic Animated Pouring Layer */}
      <PourOverlay
        pour={pourAnim}
        sourceBottle={pourAnim ? bottles[pourAnim.from] : []}
        design={save.equipped.bottle}
        liquidTheme={save.equipped.liquid}
        pourStyle={save.equipped.pour}
        showSymbols={save.settings.colorBlindSymbols}
        colorOffset={colorOffset}
        hiddenSegments={pourAnim ? hiddenMask[pourAnim.from] : undefined}
      />

      {/* Victory Crystal Burst */}
      <CelebrationBurst activeKey={burstKey} />

      {/* Skip Level Confirmation Modal */}
      {showSkipConfirm && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-panel animate-modal-enter w-full max-w-xs rounded-3xl p-6 text-center">
            <h3 className="font-display text-lg font-semibold text-white">Skip Level?</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Unlock Level {level.id + 1} immediately for{' '}
              <strong className="text-amber-200">{TOOL_COSTS.SKIP_LEVEL} coins</strong>. You can
              always replay this puzzle later.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowSkipConfirm(false)}
                className="glass-button flex-1 rounded-xl py-2.5 text-xs font-medium text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSkipConfirm(false);
                  if (onSpendCoins(TOOL_COSTS.SKIP_LEVEL)) {
                    audioEngine.playClick();
                    onSkipLevel();
                  } else {
                    showToast(`Need ${TOOL_COSTS.SKIP_LEVEL} coins to skip`);
                    audioEngine.playInvalid();
                  }
                }}
                className="primary-crystal-btn flex-1 rounded-xl py-2.5 text-xs font-semibold text-white"
              >
                Skip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pause Menu */}
      {paused && (
        <PauseModal
          settings={save.settings}
          onResume={() => {
            audioEngine.playClick();
            setPaused(false);
          }}
          onRestart={handleRestart}
          onExit={onExit}
          onToggleSetting={onToggleSetting}
        />
      )}

      {/* Victory Screen */}
      {victoryData && (
        <VictoryModal
          mode={mode}
          levelLabel={levelLabel}
          stars={victoryData.stars}
          coinsEarned={victoryData.coinsEarned}
          moves={moves}
          parMoves={level.parMoves}
          elapsedSec={elapsedSec}
          newlyUnlockedCount={victoryData.newlyUnlockedCount}
          hasNext={hasNext || mode === 'ENDLESS'}
          nextChallengeHint={
            mode !== 'DAILY' && mode !== 'ENDLESS' && level.id < 100
              ? (() => {
                  const nxt = getLevel(level.id + 1);
                  const frost = countHiddenSegments(nxt.hiddenMask);
                  return `${nxt.tier} · ${nxt.colors} colors${frost > 0 ? ` · ${frost} frosted` : ''}`;
                })()
              : mode === 'ENDLESS'
                ? `Stage ${level.id + 1} escalates further`
                : undefined
          }
          onNext={onNext}
          onReplay={handleRestart}
          onMenu={onExit}
        />
      )}

      {/* Game Over Screen */}
      {gameOverReason && (
        <GameOverModal
          reason={gameOverReason}
          canUndo={history.length > 0 && (!isHardcore || hardcoreUndosLeft > 0)}
          canAddBottle={!isHardcore && !extraBottleAdded}
          extraBottleCost={TOOL_COSTS.EXTRA_BOTTLE}
          coins={save.coins}
          onUndo={handleUndo}
          onAddBottle={handleAddExtraBottle}
          onRestart={handleRestart}
          onMenu={onExit}
        />
      )}
    </div>
  );
};
