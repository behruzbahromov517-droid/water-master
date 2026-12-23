import { ACHIEVEMENTS } from '../data/catalog';
import type { PlayerSave } from '../types/game';

const STORAGE_KEY = 'water_master_save_v1';

export function createDefaultSave(): PlayerSave {
  return {
    version: 1,
    playerName: 'Strategist',
    coins: 150,
    unlockedLevel: 1,
    levelRecords: {},
    achievements: {},
    claimedAchievements: {},
    ownedItems: {
      bottle: ['cylinder'],
      liquid: ['glacial'],
      background: ['alpine'],
      effect: ['frost'],
      pour: ['silk'],
    },
    equipped: {
      bottle: 'cylinder',
      liquid: 'glacial',
      background: 'alpine',
      effect: 'frost',
      pour: 'silk',
    },
    settings: {
      sfxEnabled: true,
      musicEnabled: true,
      sfxVolume: 0.72,
      musicVolume: 0.35,
      vibrationEnabled: true,
      colorBlindSymbols: false,
      reduceSnow: false,
    },
    stats: {
      totalVictories: 0,
      totalMoves: 0,
      totalPlayTimeSec: 0,
      perfectSolves: 0,
      fastestSolveSec: null,
      endlessBestStage: 0,
      hardcoreVictories: 0,
      dailyStreak: 0,
      bestDailyStreak: 0,
      completedDailyDates: [],
      lastDailyDate: null,
      hintsUsed: 0,
      extraBottlesUsed: 0,
    },
  };
}

export function loadSave(): PlayerSave {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<PlayerSave>;
    const base = createDefaultSave();

    return {
      ...base,
      ...parsed,
      ownedItems: {
        bottle: parsed.ownedItems?.bottle?.length ? parsed.ownedItems.bottle : base.ownedItems.bottle,
        liquid: parsed.ownedItems?.liquid?.length ? parsed.ownedItems.liquid : base.ownedItems.liquid,
        background: parsed.ownedItems?.background?.length
          ? parsed.ownedItems.background
          : base.ownedItems.background,
        effect: parsed.ownedItems?.effect?.length ? parsed.ownedItems.effect : base.ownedItems.effect,
        pour: parsed.ownedItems?.pour?.length ? parsed.ownedItems.pour : base.ownedItems.pour,
      },
      equipped: {
        ...base.equipped,
        ...(parsed.equipped || {}),
      },
      settings: {
        ...base.settings,
        ...(parsed.settings || {}),
      },
      stats: {
        ...base.stats,
        ...(parsed.stats || {}),
        completedDailyDates: Array.isArray(parsed.stats?.completedDailyDates)
          ? parsed.stats.completedDailyDates
          : [],
      },
      levelRecords: parsed.levelRecords || {},
      achievements: parsed.achievements || {},
      claimedAchievements: parsed.claimedAchievements || {},
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(save: PlayerSave): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearSave(): PlayerSave {
  const fresh = createDefaultSave();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  persistSave(fresh);
  return fresh;
}

export function getAchievementProgress(save: PlayerSave, achievementId: string): number {
  const completedCount = Object.keys(save.levelRecords).length;
  const highestLevelCleared = Object.keys(save.levelRecords).reduce(
    (max, k) => Math.max(max, Number(k)),
    0
  );

  switch (achievementId) {
    case 'first_victory':
      return Math.min(1, save.stats.totalVictories);
    case 'color_master':
      return Math.min(25, completedCount);
    case 'speed_master':
      return save.stats.fastestSolveSec !== null && save.stats.fastestSolveSec <= 25 ? 1 : 0;
    case 'puzzle_expert':
      return highestLevelCleared >= 51 ? 1 : 0;
    case 'levels_50':
      return Math.min(50, completedCount);
    case 'levels_100':
      return Math.min(100, completedCount);
    case 'perfect_solver':
      return Math.min(10, save.stats.perfectSolves);
    case 'daily_devotee':
      return Math.min(3, save.stats.completedDailyDates.length);
    case 'hardcore_victor':
      return Math.min(1, save.stats.hardcoreVictories);
    default:
      return 0;
  }
}

/** Returns newly unlocked achievement IDs and mutates a cloned save object */
export function evaluateAchievements(save: PlayerSave): { nextSave: PlayerSave; newlyUnlocked: string[] } {
  const nextAchievements = { ...save.achievements };
  const newlyUnlocked: string[] = [];

  for (const def of ACHIEVEMENTS) {
    if (nextAchievements[def.id]) continue;
    const progress = getAchievementProgress(save, def.id);
    if (progress >= def.target) {
      nextAchievements[def.id] = Date.now();
      newlyUnlocked.push(def.id);
    }
  }

  if (newlyUnlocked.length === 0) {
    return { nextSave: save, newlyUnlocked };
  }

  return {
    nextSave: {
      ...save,
      achievements: nextAchievements,
    },
    newlyUnlocked,
  };
}

export function computeTotalStars(save: PlayerSave): number {
  return Object.values(save.levelRecords).reduce((sum, rec) => sum + (rec.stars || 0), 0);
}

export function computeDailyStreak(prevLastDate: string | null, prevStreak: number, todayKey: string): number {
  if (prevLastDate === todayKey) return Math.max(1, prevStreak);
  if (!prevLastDate) return 1;

  const prev = new Date(`${prevLastDate}T00:00:00`);
  const today = new Date(`${todayKey}T00:00:00`);
  const diffDays = Math.round((today.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays === 1 ? prevStreak + 1 : 1;
}
