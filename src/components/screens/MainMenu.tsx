import React from 'react';
import {
  Award,
  Calendar,
  Coins,
  Grid2x2,
  Layers,
  Play,
  Settings,
  ShoppingBag,
  Star,
  User,
} from 'lucide-react';
import { computeTotalStars } from '../../engine/saveSystem';
import { getTodayKey } from '../../engine/puzzleEngine';
import { GlassBottle } from '../GlassBottle';
import { PWAInstallButton } from '../PWAInstallButton';
import type { GameScreen, PlayerSave } from '../../types/game';

interface MainMenuProps {
  save: PlayerSave;
  onNavigate: (screen: GameScreen) => void;
  onContinue: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ save, onNavigate, onContinue }) => {
  const totalStars = computeTotalStars(save);
  const completedCount = Object.keys(save.levelRecords).length;
  const todayKey = getTodayKey();
  const dailyDone = save.stats.completedDailyDates.includes(todayKey);

  const navItems: { screen: GameScreen; label: string; meta: string; icon: React.ReactNode }[] = [
    {
      screen: 'LEVELS',
      label: 'Level Selection',
      meta: `${completedCount}/100 solved`,
      icon: <Grid2x2 className="h-5 w-5 text-cyan-200" />,
    },
    {
      screen: 'MODES',
      label: 'Game Modes',
      meta: '6 distinct rulesets',
      icon: <Layers className="h-5 w-5 text-violet-200" />,
    },
    {
      screen: 'DAILY',
      label: 'Daily Challenge',
      meta: dailyDone ? 'Completed today' : 'New puzzle ready',
      icon: <Calendar className="h-5 w-5 text-sky-200" />,
    },
    {
      screen: 'ACHIEVEMENTS',
      label: 'Achievements',
      meta: `${Object.keys(save.achievements).length} unlocked`,
      icon: <Award className="h-5 w-5 text-amber-200" />,
    },
    {
      screen: 'SHOP',
      label: 'Shop',
      meta: 'Bottles & winter vistas',
      icon: <ShoppingBag className="h-5 w-5 text-cyan-200" />,
    },
    {
      screen: 'PROFILE',
      label: 'Player Profile',
      meta: save.playerName,
      icon: <User className="h-5 w-5 text-indigo-200" />,
    },
  ];

  return (
    <div className="relative z-10 flex h-dvh-safe w-full flex-col pt-safe pb-safe">
      {/* Compact single-row top header */}
      <header className="flex shrink-0 items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
        <div className="flex items-center gap-4 text-xs text-sky-100/90 sm:text-sm">
          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
            <Coins className="h-4 w-4 text-amber-300" />
            <span>{save.coins}</span>
          </span>
          <span aria-hidden="true" className="text-sky-200/30">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
            <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
            <span>{totalStars}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <PWAInstallButton compact />
          </div>
          <button
            type="button"
            onClick={() => onNavigate('SETTINGS')}
            aria-label="Settings"
            className="glass-button flex h-11 w-11 items-center justify-center rounded-xl text-sky-100"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main balanced viewport layout: splits gracefully on desktop, stacks cleanly on mobile */}
      <main className="winter-scroll flex flex-1 flex-col justify-center px-5 pb-8 sm:px-8 lg:px-12">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Hero focal column */}
          <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
            <div className="mb-5 hidden items-end gap-3 sm:flex">
              <GlassBottle
                bottle={[0, 3, 4, 6]}
                index={0}
                design={save.equipped.bottle}
                liquidTheme={save.equipped.liquid}
                isSelected={false}
                isValidTarget={false}
                isInvalidShake={false}
                isHintSource={false}
                isHintTarget={false}
                showSymbols={save.settings.colorBlindSymbols}
                width={48}
                height={98}
                staticOnly
              />
              <GlassBottle
                bottle={[1, 1, 1, 1]}
                index={1}
                design={save.equipped.bottle}
                liquidTheme={save.equipped.liquid}
                isSelected={false}
                isValidTarget={false}
                isInvalidShake={false}
                isHintSource={false}
                isHintTarget={false}
                showSymbols={save.settings.colorBlindSymbols}
                width={58}
                height={118}
                staticOnly
              />
              <GlassBottle
                bottle={[2, 5, 7, 8]}
                index={2}
                design={save.equipped.bottle}
                liquidTheme={save.equipped.liquid}
                isSelected={false}
                isValidTarget={false}
                isInvalidShake={false}
                isHintSource={false}
                isHintTarget={false}
                showSymbols={save.settings.colorBlindSymbols}
                width={48}
                height={98}
                staticOnly
              />
            </div>

            <p className="text-xs font-medium tracking-[0.2em] text-cyan-200/80 uppercase">
              Winter Sanctuary
            </p>
            <h1 className="font-display mt-2 text-balance text-4xl font-semibold tracking-[0.1em] text-white sm:text-5xl lg:text-6xl">
              WATER MASTER
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-200/85 sm:text-base">
              100 logic-verified color sorting puzzles crafted for focused, deliberate play across
              desktop and mobile.
            </p>

            <div className="mt-6 flex w-full max-w-sm flex-col gap-3 sm:flex-row lg:max-w-md">
              <button
                type="button"
                onClick={onContinue}
                className="primary-crystal-btn flex flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl px-7 py-4 text-base font-semibold text-white"
              >
                <Play className="h-5 w-5 fill-white" />
                <span>Play Level {save.unlockedLevel}</span>
              </button>
            </div>

            <div className="mt-4 w-full max-w-sm sm:hidden">
              <PWAInstallButton />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-sky-100/70 lg:justify-start">
              <span className="font-mono tabular-nums">{completedCount}/100 levels</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{save.stats.totalVictories} victories</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{save.stats.dailyStreak} day streak</span>
            </div>
          </div>

          {/* Menu destinations column */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-6">
            {navItems.map((item) => (
              <button
                key={item.screen}
                type="button"
                onClick={() => onNavigate(item.screen)}
                className="glass-button flex min-h-[96px] flex-col items-start justify-between rounded-2xl p-4 text-left sm:min-h-[108px] sm:p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/6">
                  {item.icon}
                </div>
                <div className="mt-3">
                  <div className="text-sm font-semibold text-white sm:text-base">{item.label}</div>
                  <div className="mt-0.5 truncate text-xs text-sky-100/68">{item.meta}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
