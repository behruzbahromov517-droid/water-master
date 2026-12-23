/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ACHIEVEMENTS } from './data/catalog';
import { audioEngine } from './engine/audioEngine';
import { getDailyChallenge, getEndlessLevel, getLevel, getTodayKey } from './engine/puzzleEngine';
import {
  clearSave,
  computeDailyStreak,
  evaluateAchievements,
  loadSave,
  persistSave,
} from './engine/saveSystem';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { WinterBackdrop } from './components/WinterBackdrop';
import { SplashScreen } from './components/screens/SplashScreen';
import { MainMenu } from './components/screens/MainMenu';
import { LevelSelectScreen } from './components/screens/LevelSelectScreen';
import { GameModesScreen } from './components/screens/GameModesScreen';
import { DailyChallengeScreen } from './components/screens/DailyChallengeScreen';
import { GameplayScreen } from './components/screens/GameplayScreen';
import { AchievementsScreen } from './components/screens/AchievementsScreen';
import { ShopScreen } from './components/screens/ShopScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { ProfileScreen } from './components/screens/ProfileScreen';
import type {
  AudioSettings,
  GameMode,
  GameScreen,
  LevelDef,
  PlayerSave,
  ShopItem,
} from './types/game';

export default function App() {
  const [save, setSave] = useState<PlayerSave>(() => loadSave());
  const [screen, setScreen] = useState<GameScreen>('SPLASH');
  const [mode, setMode] = useState<GameMode>('CLASSIC');
  const [currentLevel, setCurrentLevel] = useState<LevelDef>(() => getLevel(1));
  const [endlessSeed, setEndlessSeed] = useState<number>(() => Math.floor(Date.now() % 1000000));
  const [endlessStage, setEndlessStage] = useState<number>(1);
  const isOnline = useOnlineStatus();

  // Keep audio engine synchronized and persist save on every change
  useEffect(() => {
    audioEngine.configure(save.settings);
    persistSave(save);
  }, [save]);

  const navigate = useCallback((next: GameScreen) => {
    audioEngine.unlock();
    audioEngine.playClick();
    setScreen(next);
  }, []);

  const launchLevel = useCallback((levelId: number, selectedMode: GameMode) => {
    audioEngine.unlock();
    audioEngine.playClick();
    setMode(selectedMode);
    setCurrentLevel(getLevel(levelId));
    setScreen('PLAYING');
  }, []);

  const launchDaily = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playClick();
    setMode('DAILY');
    setCurrentLevel(getDailyChallenge(getTodayKey()));
    setScreen('PLAYING');
  }, []);

  const launchEndless = useCallback((stage = 1, seed?: number) => {
    audioEngine.unlock();
    audioEngine.playClick();
    const s = seed ?? Math.floor(Date.now() % 1000000);
    setEndlessSeed(s);
    setEndlessStage(stage);
    setMode('ENDLESS');
    setCurrentLevel(getEndlessLevel(stage, s));
    setScreen('PLAYING');
  }, []);

  const handleSelectMode = useCallback(
    (selectedMode: GameMode) => {
      if (selectedMode === 'DAILY') {
        navigate('DAILY');
      } else if (selectedMode === 'ENDLESS') {
        launchEndless(1);
      } else if (selectedMode === 'HARDCORE') {
        const target = Math.max(10, Math.min(100, save.unlockedLevel));
        launchLevel(target, 'HARDCORE');
      } else {
        launchLevel(save.unlockedLevel, selectedMode);
      }
    },
    [navigate, launchEndless, launchLevel, save.unlockedLevel]
  );

  const handleSpendCoins = useCallback(
    (amount: number): boolean => {
      if (save.coins < amount) return false;
      setSave((prev) => ({ ...prev, coins: Math.max(0, prev.coins - amount) }));
      return true;
    },
    [save.coins]
  );

  const handleVictory = useCallback(
    (payload: {
      stars: number;
      coinsEarned: number;
      moves: number;
      elapsedSec: number;
      usedAssist: boolean;
    }): number => {
      const computeNext = (prev: PlayerSave): { next: PlayerSave; unlockedCount: number } => {
        const next: PlayerSave = {
          ...prev,
          coins: prev.coins + payload.coinsEarned,
          levelRecords: { ...prev.levelRecords },
          stats: {
            ...prev.stats,
            totalVictories: prev.stats.totalVictories + 1,
            totalMoves: prev.stats.totalMoves + payload.moves,
            totalPlayTimeSec: prev.stats.totalPlayTimeSec + payload.elapsedSec,
            perfectSolves:
              payload.stars === 3 && !payload.usedAssist
                ? prev.stats.perfectSolves + 1
                : prev.stats.perfectSolves,
            fastestSolveSec:
              prev.stats.fastestSolveSec === null
                ? payload.elapsedSec
                : Math.min(prev.stats.fastestSolveSec, payload.elapsedSec),
            hardcoreVictories:
              mode === 'HARDCORE'
                ? prev.stats.hardcoreVictories + 1
                : prev.stats.hardcoreVictories,
            endlessBestStage:
              mode === 'ENDLESS'
                ? Math.max(prev.stats.endlessBestStage, currentLevel.id)
                : prev.stats.endlessBestStage,
            completedDailyDates: [...prev.stats.completedDailyDates],
          },
        };

        if (mode !== 'DAILY' && mode !== 'ENDLESS' && currentLevel.id >= 1 && currentLevel.id <= 100) {
          const existing = next.levelRecords[currentLevel.id];
          next.levelRecords[currentLevel.id] = {
            stars: existing ? Math.max(existing.stars, payload.stars) : payload.stars,
            bestTimeSec: existing
              ? Math.min(existing.bestTimeSec, payload.elapsedSec)
              : payload.elapsedSec,
            bestMoves: existing ? Math.min(existing.bestMoves, payload.moves) : payload.moves,
            completedAt: Date.now(),
          };
          if (currentLevel.id >= next.unlockedLevel && currentLevel.id < 100) {
            next.unlockedLevel = currentLevel.id + 1;
          }
        }

        if (mode === 'DAILY') {
          const today = getTodayKey();
          if (!next.stats.completedDailyDates.includes(today)) {
            next.stats.completedDailyDates.push(today);
            const streak = computeDailyStreak(prev.stats.lastDailyDate, prev.stats.dailyStreak, today);
            next.stats.dailyStreak = streak;
            next.stats.bestDailyStreak = Math.max(prev.stats.bestDailyStreak, streak);
            next.stats.lastDailyDate = today;
          }
        }

        const evaluated = evaluateAchievements(next);
        return { next: evaluated.nextSave, unlockedCount: evaluated.newlyUnlocked.length };
      };

      const preview = computeNext(save);
      if (preview.unlockedCount > 0) {
        audioEngine.playAchievement();
      }
      setSave((prev) => computeNext(prev).next);
      return preview.unlockedCount;
    },
    [mode, currentLevel.id, save]
  );

  const handleNext = useCallback(() => {
    if (mode === 'ENDLESS') {
      launchEndless(endlessStage + 1, endlessSeed);
    } else if (mode === 'DAILY') {
      navigate('MENU');
    } else if (currentLevel.id < 100) {
      launchLevel(currentLevel.id + 1, mode);
    } else {
      navigate('LEVELS');
    }
  }, [mode, endlessStage, endlessSeed, currentLevel.id, launchEndless, launchLevel, navigate]);

  const handleSkipLevel = useCallback(() => {
    if (currentLevel.id >= 100) return;
    setSave((prev) => ({
      ...prev,
      unlockedLevel: Math.max(prev.unlockedLevel, Math.min(100, currentLevel.id + 1)),
    }));
    launchLevel(currentLevel.id + 1, mode);
  }, [currentLevel.id, launchLevel, mode]);

  const handleClaimAchievement = useCallback((id: string) => {
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;
    audioEngine.playAchievement();
    setSave((prev) => {
      if (prev.claimedAchievements[id] || !prev.achievements[id]) return prev;
      return {
        ...prev,
        coins: prev.coins + def.rewardCoins,
        claimedAchievements: { ...prev.claimedAchievements, [id]: true },
      };
    });
  }, []);

  const handleBuyOrEquip = useCallback((item: ShopItem) => {
    audioEngine.playClick();
    setSave((prev) => {
      const cat = item.category;
      const ownedList = prev.ownedItems[cat] as string[];
      const alreadyOwned = ownedList.includes(item.id);
      if (!alreadyOwned && prev.coins < item.price) return prev;

      const nextOwned = alreadyOwned
        ? prev.ownedItems
        : {
            ...prev.ownedItems,
            [cat]: [...ownedList, item.id],
          };

      return {
        ...prev,
        coins: alreadyOwned ? prev.coins : prev.coins - item.price,
        ownedItems: nextOwned,
        equipped: {
          ...prev.equipped,
          [cat]: item.id,
        },
      };
    });
  }, []);

  const handleUpdateSettings = useCallback((nextSettings: AudioSettings) => {
    setSave((prev) => ({ ...prev, settings: nextSettings }));
  }, []);

  const handleToggleSingleSetting = useCallback(
    (key: 'sfxEnabled' | 'musicEnabled' | 'vibrationEnabled') => {
      audioEngine.playClick();
      setSave((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          [key]: !prev.settings[key],
        },
      }));
    },
    []
  );

  const handleResetProgress = useCallback(() => {
    audioEngine.playClick();
    setSave(clearSave());
    setScreen('MENU');
  }, []);

  return (
    <div className="relative h-dvh-safe w-full overflow-hidden bg-[#08101f] text-slate-100">
      <WinterBackdrop
        backgroundId={save.equipped.background}
        effectId={save.equipped.effect}
        reduceSnow={save.settings.reduceSnow}
        blur={screen === 'PLAYING'}
      />

      {screen === 'SPLASH' && (
        <SplashScreen
          bottleDesign={save.equipped.bottle}
          liquidTheme={save.equipped.liquid}
          onEnter={() => navigate('MENU')}
        />
      )}

      {screen === 'MENU' && (
        <MainMenu
          save={save}
          onNavigate={navigate}
          onContinue={() => launchLevel(save.unlockedLevel, 'CLASSIC')}
        />
      )}

      {screen === 'LEVELS' && (
        <LevelSelectScreen
          save={save}
          onBack={() => navigate('MENU')}
          onSelectLevel={(id) => launchLevel(id, 'CLASSIC')}
        />
      )}

      {screen === 'MODES' && (
        <GameModesScreen
          save={save}
          onBack={() => navigate('MENU')}
          onSelectMode={handleSelectMode}
        />
      )}

      {screen === 'DAILY' && (
        <DailyChallengeScreen
          save={save}
          onBack={() => navigate('MENU')}
          onPlayDaily={launchDaily}
        />
      )}

      {screen === 'PLAYING' && (
        <GameplayScreen
          mode={mode}
          level={currentLevel}
          save={save}
          hasNext={mode === 'ENDLESS' || (mode !== 'DAILY' && currentLevel.id < 100)}
          onExit={() => navigate('MENU')}
          onNext={handleNext}
          onSkipLevel={handleSkipLevel}
          onSpendCoins={handleSpendCoins}
          onToggleSetting={handleToggleSingleSetting}
          onVictory={handleVictory}
          onTrackHintUsed={() =>
            setSave((prev) => ({
              ...prev,
              stats: { ...prev.stats, hintsUsed: prev.stats.hintsUsed + 1 },
            }))
          }
          onTrackExtraBottleUsed={() =>
            setSave((prev) => ({
              ...prev,
              stats: { ...prev.stats, extraBottlesUsed: prev.stats.extraBottlesUsed + 1 },
            }))
          }
        />
      )}

      {screen === 'ACHIEVEMENTS' && (
        <AchievementsScreen
          save={save}
          onBack={() => navigate('MENU')}
          onClaim={handleClaimAchievement}
        />
      )}

      {screen === 'SHOP' && (
        <ShopScreen
          save={save}
          onBack={() => navigate('MENU')}
          onBuyOrEquip={handleBuyOrEquip}
        />
      )}

      {screen === 'SETTINGS' && (
        <SettingsScreen
          settings={save.settings}
          onBack={() => navigate('MENU')}
          onChange={handleUpdateSettings}
          onResetProgress={handleResetProgress}
        />
      )}

      {screen === 'PROFILE' && (
        <ProfileScreen
          save={save}
          onBack={() => navigate('MENU')}
          onUpdateName={(name) => setSave((prev) => ({ ...prev, playerName: name }))}
        />
      )}

      {!isOnline && (
        <div className="pointer-events-none fixed bottom-3 left-3 z-50 rounded-lg bg-slate-900/90 px-3 py-1.5 text-[11px] font-medium text-amber-200 ring-1 ring-amber-300/30">
          Offline Mode — Playing saved puzzles
        </div>
      )}
    </div>
  );
}
