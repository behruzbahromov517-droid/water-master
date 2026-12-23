import { BOTTLE_CAPACITY } from '../data/catalog';
import type { Bottle, DifficultyTier, LevelDef, Move } from '../types/game';

/** Deterministic PRNG (Mulberry32) so every level & daily challenge is reproducible and unique */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function cloneBottles(bottles: Bottle[]): Bottle[] {
  return bottles.map((b) => b.slice());
}

export function cloneMask(mask: boolean[][]): boolean[][] {
  return mask.map((row) => row.slice());
}

export function topColor(bottle: Bottle): number | null {
  return bottle.length === 0 ? null : bottle[bottle.length - 1];
}

export function topRunLength(bottle: Bottle): number {
  if (bottle.length === 0) return 0;
  const c = bottle[bottle.length - 1];
  let count = 1;
  for (let i = bottle.length - 2; i >= 0; i--) {
    if (bottle[i] === c) count++;
    else break;
  }
  return count;
}

export function isBottleComplete(bottle: Bottle, capacity = BOTTLE_CAPACITY): boolean {
  if (bottle.length !== capacity) return false;
  const c = bottle[0];
  for (let i = 1; i < capacity; i++) {
    if (bottle[i] !== c) return false;
  }
  return true;
}

export function isBottleMono(bottle: Bottle): boolean {
  if (bottle.length <= 1) return true;
  const c = bottle[0];
  for (let i = 1; i < bottle.length; i++) {
    if (bottle[i] !== c) return false;
  }
  return true;
}

export function isSolved(bottles: Bottle[], capacity = BOTTLE_CAPACITY): boolean {
  for (const b of bottles) {
    if (b.length === 0) continue;
    if (b.length !== capacity || !isBottleMono(b)) return false;
  }
  return true;
}

export function canPour(bottles: Bottle[], from: number, to: number, capacity = BOTTLE_CAPACITY): boolean {
  if (from === to) return false;
  if (from < 0 || to < 0 || from >= bottles.length || to >= bottles.length) return false;
  const src = bottles[from];
  const dst = bottles[to];
  if (src.length === 0) return false;
  if (dst.length >= capacity) return false;
  if (dst.length === 0) return true;
  return src[src.length - 1] === dst[dst.length - 1];
}

export function getPourCount(bottles: Bottle[], from: number, to: number, capacity = BOTTLE_CAPACITY): number {
  if (!canPour(bottles, from, to, capacity)) return 0;
  const run = topRunLength(bottles[from]);
  const space = capacity - bottles[to].length;
  return Math.min(run, space);
}

export function applyMove(bottles: Bottle[], from: number, to: number, capacity = BOTTLE_CAPACITY): Bottle[] {
  const count = getPourCount(bottles, from, to, capacity);
  if (count === 0) return cloneBottles(bottles);
  const next = cloneBottles(bottles);
  const color = next[from][next[from].length - 1];
  for (let i = 0; i < count; i++) {
    next[from].pop();
    next[to].push(color);
  }
  return next;
}

/** Reveal any frosted segment that is now the top exposed color (or contiguous with top exposed color) */
export function revealTopSegments(bottles: Bottle[], mask: boolean[][]): boolean[][] {
  const next = cloneMask(mask);
  for (let i = 0; i < bottles.length; i++) {
    const b = bottles[i];
    if (!next[i]) next[i] = [];
    // Ensure array matches bottle length
    while (next[i].length > b.length) next[i].pop();
    while (next[i].length < b.length) next[i].push(false);
    if (b.length === 0) continue;
    // Always reveal the top element and any identical adjacent colors directly below it
    const topIdx = b.length - 1;
    const tc = b[topIdx];
    next[i][topIdx] = false;
    for (let j = topIdx - 1; j >= 0; j--) {
      if (b[j] === tc) next[i][j] = false;
      else break;
    }
  }
  return next;
}

export function countHiddenSegments(mask: boolean[][]): number {
  let total = 0;
  for (const row of mask) {
    for (const h of row) if (h) total++;
  }
  return total;
}

export function getValidMoves(bottles: Bottle[], capacity = BOTTLE_CAPACITY): Move[] {
  const moves: Move[] = [];
  for (let i = 0; i < bottles.length; i++) {
    const src = bottles[i];
    if (src.length === 0 || isBottleComplete(src, capacity)) continue;
    const srcColor = src[src.length - 1];
    const run = topRunLength(src);
    const srcMono = isBottleMono(src);
    let pushedToEmpty = false;

    for (let j = 0; j < bottles.length; j++) {
      if (i === j) continue;
      const dst = bottles[j];
      if (dst.length >= capacity) continue;
      if (dst.length === 0) {
        if (srcMono || pushedToEmpty) continue;
        pushedToEmpty = true;
        moves.push({ from: i, to: j, count: run, color: srcColor });
      } else if (dst[dst.length - 1] === srcColor) {
        const count = Math.min(run, capacity - dst.length);
        moves.push({ from: i, to: j, count, color: srcColor });
      }
    }
  }
  return moves;
}

export function hasAnyLegalMove(bottles: Bottle[], capacity = BOTTLE_CAPACITY): boolean {
  for (let i = 0; i < bottles.length; i++) {
    if (bottles[i].length === 0 || isBottleComplete(bottles[i], capacity)) continue;
    for (let j = 0; j < bottles.length; j++) {
      if (canPour(bottles, i, j, capacity)) {
        if (bottles[j].length === 0 && isBottleMono(bottles[i])) continue;
        return true;
      }
    }
  }
  return false;
}

function stateKey(bottles: Bottle[]): string {
  return bottles
    .map((b) => b.join(','))
    .sort()
    .join('|');
}

function boardEntropy(bottles: Bottle[], capacity = BOTTLE_CAPACITY): number {
  let score = 0;
  for (const b of bottles) {
    if (b.length === 0) continue;
    let transitions = 0;
    for (let i = 1; i < b.length; i++) {
      if (b[i] !== b[i - 1]) transitions++;
    }
    score += transitions * 3;
    if (isBottleComplete(b, capacity)) score -= 8;
    else if (isBottleMono(b)) score -= 3;
  }
  return score;
}

function countMonoFilled(bottles: Bottle[]): number {
  let n = 0;
  for (const b of bottles) {
    if (b.length > 0 && isBottleMono(b)) n++;
  }
  return n;
}

function countColorTransitions(bottles: Bottle[]): number {
  let t = 0;
  for (const b of bottles) {
    for (let i = 1; i < b.length; i++) {
      if (b[i] !== b[i - 1]) t++;
    }
  }
  return t;
}

/** Count how many adjacent same-color pairs exist (fewer = MUCH harder puzzle!) */
function countAdjacentPairs(bottles: Bottle[]): number {
  let p = 0;
  for (const b of bottles) {
    for (let i = 1; i < b.length; i++) {
      if (b[i] === b[i - 1]) p++;
    }
  }
  return p;
}

/** Count how many colors appear on top immediately at start (fewer = harder opening!) */
function countExposedTopVariety(bottles: Bottle[]): number {
  const s = new Set<number>();
  for (const b of bottles) {
    if (b.length > 0) s.add(b[b.length - 1]);
  }
  return s.size;
}

/** Create a deeply shuffled board preserving exact capacity units per color */
function createShuffledBoard(
  colors: number,
  emptyBottles: number,
  seed: number,
  capacity = BOTTLE_CAPACITY
): Bottle[] {
  const rng = createRng(seed);
  const pool: number[] = [];
  for (let c = 0; c < colors; c++) {
    for (let k = 0; k < capacity; k++) pool.push(c);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const bottles: Bottle[] = [];
  for (let c = 0; c < colors; c++) {
    bottles.push(pool.slice(c * capacity, c * capacity + capacity));
  }
  for (let e = 0; e < emptyBottles; e++) {
    bottles.push([]);
  }
  return bottles;
}

/** Strictly reversible fallback generator */
function createGuaranteedReverseBoard(
  colors: number,
  emptyBottles: number,
  seed: number,
  capacity = BOTTLE_CAPACITY
): { bottles: Bottle[]; solutionPath: Move[] } {
  const rng = createRng(seed);
  const bottles: Bottle[] = [];
  for (let c = 0; c < colors; c++) bottles.push(Array(capacity).fill(c));
  for (let e = 0; e < emptyBottles; e++) bottles.push([]);
  const rev: Move[] = [];

  for (let step = 0; step < colors * 6; step++) {
    const cands: { from: number; to: number; k: number }[] = [];
    for (let bIdx = 0; bIdx < bottles.length; bIdx++) {
      const b = bottles[bIdx];
      if (b.length === 0) continue;
      const color = b[b.length - 1];
      const run = topRunLength(b);
      for (let aIdx = 0; aIdx < bottles.length; aIdx++) {
        if (aIdx === bIdx) continue;
        const a = bottles[aIdx];
        const free = capacity - a.length;
        if (free <= 0) continue;
        if (a.length > 0 && a[a.length - 1] === color) continue;
        const maxK = Math.min(run, free);
        for (let k = 1; k <= maxK; k++) {
          if (k === run && k < b.length) continue;
          if (k === b.length && a.length === 0) continue;
          cands.push({ from: bIdx, to: aIdx, k });
        }
      }
    }
    if (cands.length === 0) break;
    const pick = cands[Math.floor(rng() * cands.length)];
    const color = bottles[pick.from][bottles[pick.from].length - 1];
    for (let i = 0; i < pick.k; i++) {
      bottles[pick.from].pop();
      bottles[pick.to].push(color);
    }
    rev.push({ from: pick.to, to: pick.from, count: pick.k, color });
  }

  return { bottles, solutionPath: rev.reverse() };
}

/** Build deterministic frosted mystery layer mask matching level difficulty */
function buildHiddenMask(
  bottles: Bottle[],
  frostDepth: number,
  frostBottleRatio: number,
  seed: number
): boolean[][] {
  if (frostDepth <= 0 || frostBottleRatio <= 0) {
    return bottles.map((b) => Array(b.length).fill(false));
  }
  const rng = createRng(seed + 7001);
  const raw = bottles.map((b) => {
    const row = Array<boolean>(b.length).fill(false);
    if (b.length <= 1) return row;
    if (rng() <= frostBottleRatio) {
      // Freeze bottom layers up to frostDepth, always keeping top element visible
      const maxFreeze = Math.min(frostDepth, b.length - 1);
      for (let i = 0; i < maxFreeze; i++) {
        row[i] = true;
      }
    }
    return row;
  });
  return revealTopSegments(bottles, raw);
}

export function verifySolutionPath(
  initial: Bottle[],
  path: Move[],
  capacity = BOTTLE_CAPACITY
): boolean {
  let state = cloneBottles(initial);
  for (const m of path) {
    if (!canPour(state, m.from, m.to, capacity)) return false;
    state = applyMove(state, m.from, m.to, capacity);
  }
  return isSolved(state, capacity);
}

/** Fast bounded best-first solver — proves solvability & calculates real paths & hints */
export function solveWithBudget(
  start: Bottle[],
  maxNodes = 4500,
  capacity = BOTTLE_CAPACITY
): Move[] | null {
  if (isSolved(start, capacity)) return [];

  interface Node {
    bottles: Bottle[];
    moves: Move[];
    score: number;
  }

  const visited = new Set<string>();
  visited.add(stateKey(start));

  const startH = boardEntropy(start, capacity);
  const queue: Node[] = [{ bottles: cloneBottles(start), moves: [], score: startH }];
  let expanded = 0;

  while (queue.length > 0 && expanded < maxNodes) {
    let bestIdx = 0;
    let bestScore = queue[0].score;
    for (let i = 1; i < queue.length; i++) {
      if (queue[i].score < bestScore) {
        bestScore = queue[i].score;
        bestIdx = i;
      }
    }

    const current = queue[bestIdx];
    queue.splice(bestIdx, 1);
    expanded++;

    const valid = getValidMoves(current.bottles, capacity);
    for (const m of valid) {
      const nextBottles = applyMove(current.bottles, m.from, m.to, capacity);
      if (isSolved(nextBottles, capacity)) {
        return [...current.moves, m];
      }
      const key = stateKey(nextBottles);
      if (visited.has(key)) continue;
      visited.add(key);

      const h = boardEntropy(nextBottles, capacity);
      const nextMoves = [...current.moves, m];
      queue.push({
        bottles: nextBottles,
        moves: nextMoves,
        score: nextMoves.length * 0.45 + h,
      });
    }

    if (queue.length > 650) {
      queue.sort((a, b) => a.score - b.score);
      queue.length = 420;
    }
  }

  return null;
}

/** Smart Hint: returns solver-proven winning move when within budget, or best tactical move */
export function getBestHint(bottles: Bottle[], capacity = BOTTLE_CAPACITY): Move | null {
  if (isSolved(bottles, capacity)) return null;

  const budget = bottles.length <= 9 ? 3600 : bottles.length <= 12 ? 2500 : 1800;
  const solution = solveWithBudget(bottles, budget, capacity);
  if (solution && solution.length > 0) {
    return solution[0];
  }

  const valid = getValidMoves(bottles, capacity);
  if (valid.length === 0) return null;

  let bestMove: Move | null = null;
  let bestScore = -Infinity;

  for (const m of valid) {
    const src = bottles[m.from];
    const dst = bottles[m.to];
    let score = 0;

    if (dst.length > 0) {
      if (isBottleMono(dst) && dst.length + m.count === capacity) score += 85;
      else if (isBottleMono(dst)) score += 38;
      else score += 20;
      if (m.count === topRunLength(src)) score += 30;
      if (src.length === m.count) score += 45;
      score += m.count * 6;
    } else {
      if (src.length > m.count) score += 16 + m.count * 2;
      else score -= 45;
    }

    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
    }
  }

  return bestMove;
}

/**
 * Steep adult-level 100-level escalation:
 * Climbs rapidly from 3 colors -> 12 full colors, tightens empty buffers on milestone stages,
 * maximizes color fragmentation (fewer adjacent pairs), and layers winter frost mystery!
 */
export function getTierConfig(levelId: number): {
  tier: DifficultyTier;
  colors: number;
  emptyBottles: number;
  maxAdjacentPairs: number;
  frostDepth: number;
  frostBottleRatio: number;
  sampleCount: number;
  timeLimitSec: number;
  difficultyScore: number;
} {
  const lvl = Math.max(1, Math.min(100, levelId));

  if (lvl <= 10) {
    const colors = lvl <= 3 ? 3 : 4;
    return {
      tier: 'Beginner',
      colors,
      emptyBottles: 1,
      maxAdjacentPairs: lvl <= 5 ? 3 : 2,
      frostDepth: 0,
      frostBottleRatio: 0,
      sampleCount: 16,
      timeLimitSec: Math.max(55, 105 - lvl * 3 + colors * 10),
      difficultyScore: 1,
    };
  }
  if (lvl <= 20) {
    return {
      tier: 'Easy',
      colors: 5,
      emptyBottles: 1,
      maxAdjacentPairs: lvl <= 15 ? 2 : 1,
      frostDepth: 0,
      frostBottleRatio: 0,
      sampleCount: 22,
      timeLimitSec: 120 + (20 - lvl) * 2,
      difficultyScore: 2,
    };
  }
  if (lvl <= 30) {
    const isMilestone = lvl % 5 === 0;
    return {
      tier: 'Normal',
      colors: 6,
      emptyBottles: isMilestone ? 1 : 2,
      maxAdjacentPairs: 2,
      frostDepth: lvl >= 25 ? 1 : 0,
      frostBottleRatio: lvl >= 25 ? 0.35 : 0,
      sampleCount: 26,
      timeLimitSec: 130 + (isMilestone ? 20 : 0),
      difficultyScore: 3,
    };
  }
  if (lvl <= 40) {
    const isTight = lvl % 3 === 0;
    return {
      tier: 'Intermediate',
      colors: 7,
      emptyBottles: isTight ? 1 : 2,
      maxAdjacentPairs: 2,
      frostDepth: 1,
      frostBottleRatio: 0.45,
      sampleCount: 28,
      timeLimitSec: 145 + (isTight ? 20 : 0),
      difficultyScore: 4,
    };
  }
  if (lvl <= 50) {
    return {
      tier: 'Hard',
      colors: 8,
      emptyBottles: 2,
      maxAdjacentPairs: 1,
      frostDepth: lvl >= 46 ? 2 : 1,
      frostBottleRatio: 0.55,
      sampleCount: 30,
      timeLimitSec: 160,
      difficultyScore: 5,
    };
  }
  if (lvl <= 60) {
    return {
      tier: 'Expert',
      colors: 9,
      emptyBottles: 2,
      maxAdjacentPairs: 1,
      frostDepth: 2,
      frostBottleRatio: 0.65,
      sampleCount: 30,
      timeLimitSec: 180,
      difficultyScore: 6,
    };
  }
  if (lvl <= 70) {
    return {
      tier: 'Master',
      colors: 10,
      emptyBottles: 2,
      maxAdjacentPairs: 1,
      frostDepth: 2,
      frostBottleRatio: 0.78,
      sampleCount: 30,
      timeLimitSec: 205,
      difficultyScore: 7,
    };
  }
  if (lvl <= 80) {
    return {
      tier: 'Extreme',
      colors: 11,
      emptyBottles: 2,
      maxAdjacentPairs: 1,
      frostDepth: lvl >= 76 ? 3 : 2,
      frostBottleRatio: 0.85,
      sampleCount: 30,
      timeLimitSec: 230,
      difficultyScore: 8,
    };
  }
  if (lvl <= 90) {
    return {
      tier: 'Insane',
      colors: 12,
      emptyBottles: 2,
      maxAdjacentPairs: 1,
      frostDepth: 3,
      frostBottleRatio: 0.88,
      sampleCount: 30,
      timeLimitSec: 260,
      difficultyScore: 9,
    };
  }
  // Levels 91–100: Maximum-entropy 12-color Legendary gauntlets
  return {
    tier: 'Legendary',
    colors: 12,
    emptyBottles: 2,
    maxAdjacentPairs: 0,
    frostDepth: 3,
    frostBottleRatio: 1,
    sampleCount: 36,
    timeLimitSec: 295,
    difficultyScore: 10,
  };
}

/**
 * Generates multiple deeply scrambled solver-verified candidates and returns
 * the HARDEST arrangement (longest solution path, highest fragmentation, fewest pairs).
 */
function buildHardVerifiedPuzzle(
  colors: number,
  emptyBottles: number,
  maxAdjacentPairs: number,
  baseSeed: number,
  sampleCount: number
): { bottles: Bottle[]; solutionPath: Move[] } {
  let hardest: { bottles: Bottle[]; solutionPath: Move[]; hardness: number } | null = null;
  let validFound = 0;

  for (let attempt = 0; attempt < sampleCount * 3; attempt++) {
    const seed = baseSeed + attempt * 104729;
    const candidate = createShuffledBoard(colors, emptyBottles, seed, BOTTLE_CAPACITY);

    if (isSolved(candidate, BOTTLE_CAPACITY)) continue;
    if (countMonoFilled(candidate) > 0) continue;
    if (!hasAnyLegalMove(candidate, BOTTLE_CAPACITY)) continue;

    const pairs = countAdjacentPairs(candidate);
    if (pairs > maxAdjacentPairs && validFound >= 2) continue;

    const sol = solveWithBudget(candidate, colors >= 10 ? 4800 : 3800, BOTTLE_CAPACITY);
    if (!sol || sol.length < Math.max(4, colors * 2 - 2)) continue;

    validFound++;
    const trans = countColorTransitions(candidate);
    const topVar = countExposedTopVariety(candidate);
    // Higher hardness score = genuinely harder human puzzle
    const hardness = sol.length * 4 + trans * 3 - pairs * 14 + (colors - topVar) * 4;

    if (!hardest || hardness > hardest.hardness) {
      hardest = { bottles: candidate, solutionPath: sol, hardness };
    }

    if (validFound >= Math.min(8, Math.ceil(sampleCount / 3)) && pairs <= maxAdjacentPairs) {
      break;
    }
  }

  if (hardest) {
    return { bottles: hardest.bottles, solutionPath: hardest.solutionPath };
  }

  // Fallback to 2 empties if 1-empty search timed out, keeping guaranteed solvability
  if (emptyBottles === 1) {
    return buildHardVerifiedPuzzle(colors, 2, maxAdjacentPairs + 1, baseSeed + 5051, 18);
  }

  return createGuaranteedReverseBoard(colors, emptyBottles, baseSeed + 99991, BOTTLE_CAPACITY);
}

const levelCache = new Map<number, LevelDef>();

/** Generate a verified, progressively MUCH harder campaign level (1..100) */
export function getLevel(levelId: number): LevelDef {
  const id = Math.max(1, Math.min(100, Math.floor(levelId)));
  const cached = levelCache.get(id);
  if (cached) return cached;

  const cfg = getTierConfig(id);
  const { bottles, solutionPath } = buildHardVerifiedPuzzle(
    cfg.colors,
    cfg.emptyBottles,
    cfg.maxAdjacentPairs,
    id * 29919 + 41337,
    cfg.sampleCount
  );

  const emptyCount = bottles.filter((b) => b.length === 0).length;
  const parMoves = Math.max(cfg.colors, solutionPath.length);
  // Tighter move budgets on higher tiers
  const extraBuffer =
    cfg.difficultyScore <= 3 ? 6 : cfg.difficultyScore <= 6 ? 7 : cfg.difficultyScore <= 8 ? 8 : 7;
  const limitedMoveBudget = parMoves + Math.max(extraBuffer, Math.ceil(cfg.colors * 0.72));

  const hiddenMask = buildHiddenMask(
    bottles,
    cfg.frostDepth,
    cfg.frostBottleRatio,
    id * 19937
  );

  const def: LevelDef = {
    id,
    tier: cfg.tier,
    colors: cfg.colors,
    emptyBottles: emptyCount,
    totalBottles: bottles.length,
    capacity: BOTTLE_CAPACITY,
    parMoves,
    timeLimitSec: cfg.timeLimitSec,
    limitedMoveBudget,
    initialBottles: bottles,
    hiddenMask,
    difficultyScore: cfg.difficultyScore,
    solutionPath,
  };

  levelCache.set(id, def);
  return def;
}

/** Generate today's Daily Challenge keyed deterministically by YYYY-MM-DD */
export function getDailyChallenge(dateKey: string): LevelDef {
  const parts = dateKey.split('-').map(Number);
  const seed = (parts[0] || 2026) * 10000 + (parts[1] || 1) * 100 + (parts[2] || 1);
  const rng = createRng(seed * 2654435761);
  const colors = 8 + Math.floor(rng() * 4); // 8..11 distinct colors!
  const emptyBottles = 2;

  const { bottles, solutionPath } = buildHardVerifiedPuzzle(
    colors,
    emptyBottles,
    1,
    seed * 73 + 919,
    24
  );
  const parMoves = Math.max(colors * 2, solutionPath.length);

  return {
    id: 0,
    tier: colors >= 10 ? 'Extreme' : 'Expert',
    colors,
    emptyBottles,
    totalBottles: colors + emptyBottles,
    capacity: BOTTLE_CAPACITY,
    parMoves,
    timeLimitSec: 170 + colors * 20,
    limitedMoveBudget: parMoves + Math.ceil(colors * 0.8),
    initialBottles: bottles,
    hiddenMask: buildHiddenMask(bottles, 2, 0.55, seed),
    difficultyScore: colors >= 10 ? 8 : 6,
    solutionPath,
  };
}

/** Generate Endless Mode stage puzzle (rapidly escalating difficulty + frost layers!) */
export function getEndlessLevel(stage: number, runSeed: number): LevelDef {
  const s = Math.max(1, stage);
  const colors = Math.min(12, 4 + Math.floor((s - 1) / 1.5));
  const emptyBottles = colors <= 5 ? 1 : 2;
  const maxPairs = s >= 12 ? 0 : s >= 6 ? 1 : 2;
  const { bottles, solutionPath } = buildHardVerifiedPuzzle(
    colors,
    emptyBottles,
    maxPairs,
    runSeed + s * 6151,
    24
  );
  const emptyCount = bottles.filter((b) => b.length === 0).length;
  const parMoves = Math.max(colors, solutionPath.length);
  const frostDepth = s >= 12 ? 3 : s >= 7 ? 2 : s >= 4 ? 1 : 0;
  const frostRatio = s >= 12 ? 0.9 : s >= 7 ? 0.65 : s >= 4 ? 0.45 : 0;

  const tierMap: DifficultyTier[] = [
    'Beginner',
    'Easy',
    'Normal',
    'Intermediate',
    'Hard',
    'Expert',
    'Master',
    'Extreme',
    'Insane',
    'Legendary',
  ];
  const tier = tierMap[Math.min(tierMap.length - 1, Math.max(0, colors - 3))];

  return {
    id: s,
    tier,
    colors,
    emptyBottles: emptyCount,
    totalBottles: bottles.length,
    capacity: BOTTLE_CAPACITY,
    parMoves,
    timeLimitSec: 135 + colors * 20,
    limitedMoveBudget: parMoves + Math.ceil(colors * 0.8),
    initialBottles: bottles,
    hiddenMask: buildHiddenMask(bottles, frostDepth, frostRatio, runSeed + s * 333),
    difficultyScore: Math.min(10, Math.max(1, Math.ceil(s / 1.6))),
    solutionPath,
  };
}

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
