import type {
  AchievementDef,
  BackgroundThemeId,
  BottleDesignId,
  DifficultyTier,
  EffectThemeId,
  GameMode,
  LiquidThemeId,
  PourStyleId,
  ShopItem,
} from '../types/game';

export const BOTTLE_CAPACITY = 4;

export interface LiquidSwatch {
  name: string;
  top: string;
  mid: string;
  bottom: string;
  glow: string;
  symbol: string; // geometric color-blind cue rendered discreetly when enabled
}

export const LIQUID_THEMES: Record<LiquidThemeId, LiquidSwatch[]> = {
  glacial: [
    { name: 'Crimson Red', top: '#fca5a5', mid: '#dc2626', bottom: '#7f1d1d', glow: 'rgba(239,68,68,0.58)', symbol: '✚' },
    { name: 'Royal Blue', top: '#93c5fd', mid: '#2563eb', bottom: '#1e3a8a', glow: 'rgba(59,130,246,0.58)', symbol: '◆' },
    { name: 'Emerald Green', top: '#86efac', mid: '#16a34a', bottom: '#14532d', glow: 'rgba(34,197,94,0.52)', symbol: '⬢' },
    { name: 'Golden Yellow', top: '#fef08a', mid: '#eab308', bottom: '#854d0e', glow: 'rgba(234,179,8,0.55)', symbol: '★' },
    { name: 'Royal Purple', top: '#d8b4fe', mid: '#9333ea', bottom: '#4c1d95', glow: 'rgba(168,85,247,0.58)', symbol: '▲' },
    { name: 'Tangerine Orange', top: '#fdba74', mid: '#f97316', bottom: '#9a3412', glow: 'rgba(249,115,22,0.55)', symbol: '▼' },
    { name: 'Glacier Cyan', top: '#a5f3fc', mid: '#06b6d4', bottom: '#155e75', glow: 'rgba(34,211,238,0.56)', symbol: '●' },
    { name: 'Hot Rose Pink', top: '#fbcfe8', mid: '#ec4899', bottom: '#831843', glow: 'rgba(236,72,153,0.55)', symbol: '✦' },
    { name: 'Fresh Lime', top: '#d9f99d', mid: '#84cc16', bottom: '#3f6212', glow: 'rgba(132,204,22,0.52)', symbol: '■' },
    { name: 'Warm Brown', top: '#e2c2a4', mid: '#8b5a2b', bottom: '#45240e', glow: 'rgba(180,120,70,0.48)', symbol: '◈' },
    { name: 'Pearl White', top: '#ffffff', mid: '#cbd5e1', bottom: '#475569', glow: 'rgba(241,245,249,0.52)', symbol: '◉' },
    { name: 'Deep Teal', top: '#5eead4', mid: '#0f766e', bottom: '#042f2e', glow: 'rgba(20,184,166,0.52)', symbol: '✧' },
  ],
  nordic: [
    { name: 'Lingonberry Red', top: '#fda4af', mid: '#e11d48', bottom: '#881337', glow: 'rgba(244,63,94,0.55)', symbol: '✚' },
    { name: 'Fjord Blue', top: '#93c5fd', mid: '#1d4ed8', bottom: '#172554', glow: 'rgba(59,130,246,0.55)', symbol: '◆' },
    { name: 'Spruce Green', top: '#6ee7b7', mid: '#059669', bottom: '#064e3b', glow: 'rgba(16,185,129,0.52)', symbol: '⬢' },
    { name: 'Birch Gold', top: '#fef08a', mid: '#ca8a04', bottom: '#713f12', glow: 'rgba(234,179,8,0.52)', symbol: '★' },
    { name: 'Heather Violet', top: '#c4b5fd', mid: '#7c3aed', bottom: '#2e1065', glow: 'rgba(139,92,246,0.55)', symbol: '▲' },
    { name: 'Cloudberry Orange', top: '#fed7aa', mid: '#ea580c', bottom: '#7c2d12', glow: 'rgba(249,115,22,0.52)', symbol: '▼' },
    { name: 'Sea Ice Cyan', top: '#a5f3fc', mid: '#0891b2', bottom: '#164e63', glow: 'rgba(6,182,212,0.55)', symbol: '●' },
    { name: 'Magenta Dusk', top: '#f5d0fe', mid: '#c026d3', bottom: '#701a75', glow: 'rgba(217,70,239,0.52)', symbol: '✦' },
    { name: 'Moss Lime', top: '#bef264', mid: '#65a30d', bottom: '#365314', glow: 'rgba(132,204,22,0.5)', symbol: '■' },
    { name: 'Cedar Cognac', top: '#fcd34d', mid: '#92400e', bottom: '#451a03', glow: 'rgba(180,83,9,0.5)', symbol: '◈' },
    { name: 'Frost Silver', top: '#f8fafc', mid: '#94a3b8', bottom: '#334155', glow: 'rgba(203,213,225,0.48)', symbol: '◉' },
    { name: 'Midnight Indigo', top: '#818cf8', mid: '#3730a3', bottom: '#1e1b4b', glow: 'rgba(79,70,229,0.55)', symbol: '✧' },
  ],
  minerals: [
    { name: 'Ruby Garnet', top: '#fca5a5', mid: '#b91c1c', bottom: '#450a0a', glow: 'rgba(220,38,38,0.55)', symbol: '✚' },
    { name: 'Cobalt Lapis', top: '#7dd3fc', mid: '#0369a1', bottom: '#082f49', glow: 'rgba(14,165,233,0.55)', symbol: '◆' },
    { name: 'Malachite', top: '#86efac', mid: '#047857', bottom: '#022c22', glow: 'rgba(5,150,105,0.52)', symbol: '⬢' },
    { name: 'Citrine', top: '#fef08a', mid: '#eab308', bottom: '#713f12', glow: 'rgba(234,179,8,0.55)', symbol: '★' },
    { name: 'Charoite', top: '#d8b4fe', mid: '#7e22ce', bottom: '#3b0764', glow: 'rgba(147,51,234,0.55)', symbol: '▲' },
    { name: 'Sunstone', top: '#fdba74', mid: '#c2410c', bottom: '#431407', glow: 'rgba(234,88,12,0.52)', symbol: '▼' },
    { name: 'Aquamarine', top: '#99f6e4', mid: '#2dd4bf', bottom: '#0f766e', glow: 'rgba(45,212,191,0.55)', symbol: '●' },
    { name: 'Tourmaline', top: '#f9a8d4', mid: '#be185d', bottom: '#500724', glow: 'rgba(219,39,119,0.52)', symbol: '✦' },
    { name: 'Peridot', top: '#d9f99d', mid: '#65a30d', bottom: '#1a2e05', glow: 'rgba(132,204,22,0.5)', symbol: '■' },
    { name: 'Smoky Quartz', top: '#d6c1ae', mid: '#785134', bottom: '#362113', glow: 'rgba(146,100,66,0.48)', symbol: '◈' },
    { name: 'Moonstone', top: '#f8fafc', mid: '#cbd5e1', bottom: '#334155', glow: 'rgba(226,232,240,0.52)', symbol: '◉' },
    { name: 'Tanzanite', top: '#a5b4fc', mid: '#4338ca', bottom: '#1e1b4b', glow: 'rgba(99,102,241,0.55)', symbol: '✧' },
  ],
  solstice: [
    { name: 'Dawn Scarlet', top: '#fecdd3', mid: '#f43f5e', bottom: '#881337', glow: 'rgba(244,63,94,0.58)', symbol: '✚' },
    { name: 'Cerulean Sky', top: '#93c5fd', mid: '#2563eb', bottom: '#1e3a8a', glow: 'rgba(59,130,246,0.56)', symbol: '◆' },
    { name: 'Mint Emerald', top: '#a7f3d0', mid: '#10b981', bottom: '#064e3b', glow: 'rgba(16,185,129,0.54)', symbol: '⬢' },
    { name: 'Solar Gold', top: '#fef3c7', mid: '#f59e0b', bottom: '#78350f', glow: 'rgba(245,158,11,0.55)', symbol: '★' },
    { name: 'Violet Dusk', top: '#ddd6fe', mid: '#7c3aed', bottom: '#3b0764', glow: 'rgba(139,92,246,0.58)', symbol: '▲' },
    { name: 'Ember Orange', top: '#fed7aa', mid: '#ea580c', bottom: '#7c2d12', glow: 'rgba(249,115,22,0.54)', symbol: '▼' },
    { name: 'Polar Cyan', top: '#bae6fd', mid: '#0284c7', bottom: '#0c4a6e', glow: 'rgba(56,189,248,0.56)', symbol: '●' },
    { name: 'Glacier Pink', top: '#fbcfe8', mid: '#ec4899', bottom: '#701a75', glow: 'rgba(236,72,153,0.54)', symbol: '✦' },
    { name: 'Arctic Lime', top: '#d9f99d', mid: '#84cc16', bottom: '#365314', glow: 'rgba(132,204,22,0.52)', symbol: '■' },
    { name: 'Roasted Umber', top: '#e2c2a4', mid: '#8b5a2b', bottom: '#3e1f0a', glow: 'rgba(168,110,60,0.48)', symbol: '◈' },
    { name: 'Snow White', top: '#ffffff', mid: '#cbd5e1', bottom: '#475569', glow: 'rgba(241,245,249,0.52)', symbol: '◉' },
    { name: 'Ice Teal', top: '#99f6e4', mid: '#0d9488', bottom: '#134e4a', glow: 'rgba(20,184,166,0.54)', symbol: '✧' },
  ],
};

export interface BackgroundDef {
  id: BackgroundThemeId;
  name: string;
  image: string;
  scrim: string;
  snowTint: string;
}

export const BACKGROUNDS: Record<BackgroundThemeId, BackgroundDef> = {
  alpine: {
    id: 'alpine',
    name: 'Alpine Twilight',
    image: '/src/assets/images/winter_alpine_twilight_1798001177861.jpg',
    scrim:
      'linear-gradient(180deg, rgba(6,13,28,0.72) 0%, rgba(8,17,36,0.48) 45%, rgba(6,12,26,0.82) 100%)',
    snowTint: 'rgba(224, 242, 254, 0.85)',
  },
  fjord: {
    id: 'fjord',
    name: 'Frozen Fjord',
    image: '/src/assets/images/winter_frozen_fjord_1798001177922.jpg',
    scrim:
      'linear-gradient(180deg, rgba(7,15,30,0.70) 0%, rgba(10,20,38,0.44) 45%, rgba(5,11,24,0.84) 100%)',
    snowTint: 'rgba(241, 245, 249, 0.82)',
  },
  pine: {
    id: 'pine',
    name: 'Pine Sanctuary',
    image: '/src/assets/images/winter_pine_sanctuary_1798001178432.jpg',
    scrim:
      'linear-gradient(180deg, rgba(8,12,30,0.62) 0%, rgba(10,16,38,0.38) 45%, rgba(5,10,24,0.82) 100%)',
    snowTint: 'rgba(219, 234, 254, 0.88)',
  },
  aurora: {
    id: 'aurora',
    name: 'Aurora Summit',
    image: '/src/assets/images/winter_aurora_summit_1798001179078.jpg',
    scrim:
      'linear-gradient(180deg, rgba(5,12,24,0.66) 0%, rgba(6,16,32,0.42) 45%, rgba(4,10,22,0.86) 100%)',
    snowTint: 'rgba(165, 243, 252, 0.86)',
  },
};

export const TIER_LIST: { tier: DifficultyTier; start: number; end: number; summary: string }[] = [
  { tier: 'Beginner', start: 1, end: 10, summary: '4–5 bottles · 3–4 colors' },
  { tier: 'Easy', start: 11, end: 20, summary: '6 bottles · 5 colors' },
  { tier: 'Normal', start: 21, end: 30, summary: '7–8 bottles · 6 colors · Early Frost' },
  { tier: 'Intermediate', start: 31, end: 40, summary: '8–9 bottles · 7 colors · Tight Buffer' },
  { tier: 'Hard', start: 41, end: 50, summary: '9–10 bottles · 8 colors · Frosted Layers' },
  { tier: 'Expert', start: 51, end: 60, summary: '11 bottles · 9 colors · Deep Frost' },
  { tier: 'Master', start: 61, end: 70, summary: '12 bottles · 10 colors · Heavy Frost' },
  { tier: 'Extreme', start: 71, end: 80, summary: '13 bottles · 11 colors · Ice Veil' },
  { tier: 'Insane', start: 81, end: 90, summary: '14 bottles · All 12 colors' },
  { tier: 'Legendary', start: 91, end: 100, summary: '14 bottles · Max-Entropy 12 colors' },
];

export const MODE_INFO: {
  id: GameMode;
  title: string;
  subtitle: string;
  detail: string;
  rules: string;
}[] = [
  {
    id: 'CLASSIC',
    title: 'Classic Mode',
    subtitle: 'Unhurried strategy',
    detail: '100 handcrafted levels progressing from Beginner to Legendary.',
    rules: 'No timer or move cap. Undo, Hint, and Extra Bottle available.',
  },
  {
    id: 'TIME',
    title: 'Time Challenge',
    subtitle: 'Play against the clock',
    detail: 'Solve each configuration before the alpine frost timer reaches zero.',
    rules: 'Bonus coins awarded for rapid finishes.',
  },
  {
    id: 'LIMITED',
    title: 'Limited Moves',
    subtitle: 'Precision economy',
    detail: 'Complete each arrangement within a calibrated strategic move budget.',
    rules: 'Every pour counts. Plan chains carefully before committing.',
  },
  {
    id: 'DAILY',
    title: 'Daily Challenge',
    subtitle: 'One puzzle every day',
    detail: 'A fresh winter puzzle seeded to today’s date with streak bonuses.',
    rules: 'Available once per calendar day for maximum rewards.',
  },
  {
    id: 'ENDLESS',
    title: 'Endless Mode',
    subtitle: 'Unbounded mastery',
    detail: 'Solve continuously escalating arrangements starting fresh each run.',
    rules: 'Difficulty climbs every stage with persistent personal best.',
  },
  {
    id: 'HARDCORE',
    title: 'Hardcore Mode',
    subtitle: 'Pure deduction',
    detail: 'High-entropy puzzles with no Hints, no Skip, and only one Undo.',
    rules: 'Built for seasoned puzzle thinkers seeking true mastery.',
  },
];

export const SHOP_ITEMS: ShopItem[] = [
  // Bottle designs
  {
    id: 'cylinder' satisfies BottleDesignId,
    category: 'bottle',
    name: 'Classic Vial',
    description: 'Timeless cylindrical laboratory glass with clean curvature.',
    price: 0,
  },
  {
    id: 'faceted' satisfies BottleDesignId,
    category: 'bottle',
    name: 'Faceted Crystal',
    description: 'Architectural diamond-cut decanter catching winter light.',
    price: 260,
  },
  {
    id: 'flagon' satisfies BottleDesignId,
    category: 'bottle',
    name: 'Nordic Flagon',
    description: 'Weighted wide-base Nordic vessel with calm proportions.',
    price: 420,
  },
  {
    id: 'amphora' satisfies BottleDesignId,
    category: 'bottle',
    name: 'Crown Amphora',
    description: 'Refined arched cathedral glass with an elevated neck.',
    price: 650,
  },
  // Liquid themes
  {
    id: 'glacial' satisfies LiquidThemeId,
    category: 'liquid',
    name: 'Glacial Crystal',
    description: 'Vibrant full spectrum: red, blue, green, yellow, purple, orange & more.',
    price: 0,
    previewSwatches: ['#dc2626', '#2563eb', '#16a34a', '#eab308', '#9333ea', '#f97316'],
  },
  {
    id: 'nordic' satisfies LiquidThemeId,
    category: 'liquid',
    name: 'Nordic Botanicals',
    description: 'All 12 Nordic tones: berry red, fjord blue, spruce green, gold, violet & cyan.',
    price: 240,
    previewSwatches: ['#e11d48', '#1d4ed8', '#059669', '#ca8a04', '#7c3aed', '#0891b2'],
  },
  {
    id: 'minerals' satisfies LiquidThemeId,
    category: 'liquid',
    name: 'Midnight Minerals',
    description: 'Gemstone rainbow: ruby, cobalt, malachite, citrine, charoite & aquamarine.',
    price: 380,
    previewSwatches: ['#b91c1c', '#0369a1', '#047857', '#eab308', '#7e22ce', '#2dd4bf'],
  },
  {
    id: 'solstice' satisfies LiquidThemeId,
    category: 'liquid',
    name: 'Arctic Solstice',
    description: 'All 12 vivid shades: scarlet, sky, mint, gold, dusk violet, orange & pink.',
    price: 520,
    previewSwatches: ['#f43f5e', '#2563eb', '#10b981', '#f59e0b', '#7c3aed', '#ec4899'],
  },
  // Background sceneries
  {
    id: 'alpine' satisfies BackgroundThemeId,
    category: 'background',
    name: 'Alpine Twilight',
    description: 'High snow peaks beneath a calm blue-hour sky.',
    price: 0,
    previewImage: BACKGROUNDS.alpine.image,
  },
  {
    id: 'fjord' satisfies BackgroundThemeId,
    category: 'background',
    name: 'Frozen Fjord',
    description: 'Mirror-still Nordic ice framed by snow cliffs.',
    price: 300,
    previewImage: BACKGROUNDS.fjord.image,
  },
  {
    id: 'pine' satisfies BackgroundThemeId,
    category: 'background',
    name: 'Pine Sanctuary',
    description: 'Quiet frost-covered evergreens under twilight indigo.',
    price: 450,
    previewImage: BACKGROUNDS.pine.image,
  },
  {
    id: 'aurora' satisfies BackgroundThemeId,
    category: 'background',
    name: 'Aurora Summit',
    description: 'Polar ridges beneath refined teal and violet aurora.',
    price: 700,
    previewImage: BACKGROUNDS.aurora.image,
  },
  // Effects
  {
    id: 'frost' satisfies EffectThemeId,
    category: 'effect',
    name: 'Frost Mist',
    description: 'Gentle drifting crystalline snowfall across the vista.',
    price: 0,
  },
  {
    id: 'starlight' satisfies EffectThemeId,
    category: 'effect',
    name: 'Starlight Drift',
    description: 'Fine shimmering diamond-dust ice crystals at altitude.',
    price: 280,
  },
  {
    id: 'aurora_dust' satisfies EffectThemeId,
    category: 'effect',
    name: 'Aurora Shimmer',
    description: 'Luminous cyan and amethyst ambient drift particles.',
    price: 480,
  },
  // Pour styles
  {
    id: 'silk' satisfies PourStyleId,
    category: 'pour',
    name: 'Silk Stream',
    description: 'Smooth balanced liquid arc with soft landing ripple.',
    price: 0,
  },
  {
    id: 'ribbon' satisfies PourStyleId,
    category: 'pour',
    name: 'Glacial Ribbon',
    description: 'Crisp high-gloss stream with icy micro-droplet spray.',
    price: 220,
  },
  {
    id: 'cascade' satisfies PourStyleId,
    category: 'pour',
    name: 'Cascade Arc',
    description: 'Swift luminous pour tuned for rapid strategic play.',
    price: 360,
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_victory',
    title: 'First Victory',
    description: 'Complete your first puzzle in any mode.',
    rewardCoins: 60,
    target: 1,
    category: 'victory',
  },
  {
    id: 'color_master',
    title: 'Color Master',
    description: 'Complete 25 distinct main campaign levels.',
    rewardCoins: 200,
    target: 25,
    category: 'mastery',
  },
  {
    id: 'speed_master',
    title: 'Speed Master',
    description: 'Solve any level in 25 seconds or faster.',
    rewardCoins: 150,
    target: 1,
    category: 'speed',
  },
  {
    id: 'puzzle_expert',
    title: 'Puzzle Expert',
    description: 'Reach and clear an Expert-tier puzzle (Level 51+).',
    rewardCoins: 250,
    target: 1,
    category: 'mastery',
  },
  {
    id: 'levels_50',
    title: '50 Levels Completed',
    description: 'Conquer half of the 100-level campaign.',
    rewardCoins: 400,
    target: 50,
    category: 'victory',
  },
  {
    id: 'levels_100',
    title: '100 Levels Completed',
    description: 'Master all 100 main levels in Water Master.',
    rewardCoins: 1000,
    target: 100,
    category: 'victory',
  },
  {
    id: 'perfect_solver',
    title: 'Perfect Solver',
    description: 'Earn 3 stars without Hints or Extra Bottles 10 times.',
    rewardCoins: 300,
    target: 10,
    category: 'mastery',
  },
  {
    id: 'daily_devotee',
    title: 'Daily Strategist',
    description: 'Complete 3 Daily Challenges.',
    rewardCoins: 180,
    target: 3,
    category: 'daily',
  },
  {
    id: 'hardcore_victor',
    title: 'Pure Deduction',
    description: 'Clear a puzzle in Hardcore Mode.',
    rewardCoins: 220,
    target: 1,
    category: 'mastery',
  },
];

export const TOOL_COSTS = {
  HINT: 25,
  EXTRA_BOTTLE: 50,
  SKIP_LEVEL: 120,
} as const;
