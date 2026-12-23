export type GameScreen =
  | 'SPLASH'
  | 'MENU'
  | 'LEVELS'
  | 'MODES'
  | 'DAILY'
  | 'PLAYING'
  | 'ACHIEVEMENTS'
  | 'SHOP'
  | 'SETTINGS'
  | 'PROFILE';

export type GameMode =
  | 'CLASSIC'
  | 'TIME'
  | 'LIMITED'
  | 'DAILY'
  | 'ENDLESS'
  | 'HARDCORE';

export type DifficultyTier =
  | 'Beginner'
  | 'Easy'
  | 'Normal'
  | 'Intermediate'
  | 'Hard'
  | 'Expert'
  | 'Master'
  | 'Extreme'
  | 'Insane'
  | 'Legendary';

export type BottleDesignId = 'cylinder' | 'faceted' | 'flagon' | 'amphora';
export type LiquidThemeId = 'glacial' | 'nordic' | 'minerals' | 'solstice';
export type BackgroundThemeId = 'alpine' | 'fjord' | 'pine' | 'aurora';
export type EffectThemeId = 'frost' | 'starlight' | 'aurora_dust';
export type PourStyleId = 'silk' | 'ribbon' | 'cascade';

/** Each bottle holds up to `capacity` color indices (bottom index 0 -> top last index) */
export type Bottle = number[];

export interface Move {
  from: number;
  to: number;
  count: number;
  color: number;
}

export interface LevelDef {
  id: number;
  tier: DifficultyTier;
  colors: number;
  emptyBottles: number;
  totalBottles: number;
  capacity: number;
  parMoves: number;
  timeLimitSec: number;
  limitedMoveBudget: number;
  initialBottles: Bottle[];
  /** True where a liquid segment starts frosted/hidden until exposed at top */
  hiddenMask: boolean[][];
  /** 1..10 escalating difficulty intensity */
  difficultyScore: number;
  /** Guaranteed valid solution sequence from initialBottles */
  solutionPath: Move[];
}

export interface LevelRecord {
  stars: number;
  bestTimeSec: number;
  bestMoves: number;
  completedAt: number;
}

export interface ShopItem {
  id: string;
  category: 'bottle' | 'liquid' | 'background' | 'effect' | 'pour';
  name: string;
  description: string;
  price: number;
  previewImage?: string;
  previewSwatches?: string[];
  accentColor?: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  target: number;
  category: 'victory' | 'speed' | 'mastery' | 'daily' | 'collection';
}

export interface AudioSettings {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  vibrationEnabled: boolean;
  colorBlindSymbols: boolean;
  reduceSnow: boolean;
}

export interface PlayerStats {
  totalVictories: number;
  totalMoves: number;
  totalPlayTimeSec: number;
  perfectSolves: number;
  fastestSolveSec: number | null;
  endlessBestStage: number;
  hardcoreVictories: number;
  dailyStreak: number;
  bestDailyStreak: number;
  completedDailyDates: string[];
  lastDailyDate: string | null;
  hintsUsed: number;
  extraBottlesUsed: number;
}

export interface PlayerSave {
  version: number;
  playerName: string;
  coins: number;
  unlockedLevel: number; // 1..100
  levelRecords: Record<number, LevelRecord>;
  achievements: Record<string, number>; // id -> unlocked timestamp
  claimedAchievements: Record<string, boolean>;
  ownedItems: {
    bottle: BottleDesignId[];
    liquid: LiquidThemeId[];
    background: BackgroundThemeId[];
    effect: EffectThemeId[];
    pour: PourStyleId[];
  };
  equipped: {
    bottle: BottleDesignId;
    liquid: LiquidThemeId;
    background: BackgroundThemeId;
    effect: EffectThemeId;
    pour: PourStyleId;
  };
  settings: AudioSettings;
  stats: PlayerStats;
}

export interface PourAnimation {
  from: number;
  to: number;
  color: number;
  count: number;
  fromRect: { x: number; y: number; width: number; height: number };
  toRect: { x: number; y: number; width: number; height: number };
  pourRight: boolean;
  phase: 'lift' | 'tilt' | 'pour' | 'return';
  /** Base liquid level count inside `to` before this pour finishes */
  targetStartCount: number;
  /** Base liquid level count inside `from` before this pour starts */
  sourceStartCount: number;
  /** Full capacity of bottles */
  capacity: number;
}
