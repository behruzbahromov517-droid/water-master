import React, { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Music,
  RotateCcw,
  Snowflake,
  Smartphone,
  Volume2,
} from 'lucide-react';
import { PWAInstallButton } from '../PWAInstallButton';
import type { AudioSettings } from '../../types/game';

interface SettingsScreenProps {
  settings: AudioSettings;
  onBack: () => void;
  onChange: (next: AudioSettings) => void;
  onResetProgress: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onBack,
  onChange,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggle = (key: keyof AudioSettings) => {
    const val = settings[key];
    if (typeof val === 'boolean') {
      onChange({ ...settings, [key]: !val });
    }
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
            Settings
          </h1>
          <p className="text-xs text-sky-100/70">Audio, accessibility & device options</p>
        </div>
      </header>

      <main className="winter-scroll flex-1 px-4 py-6 sm:px-8">
        <div className="mx-auto flex max-w-xl flex-col gap-5 pb-10">
          {/* Audio */}
          <section className="glass-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold tracking-wider text-cyan-200/85 uppercase">
              Audio
            </h2>

            <div className="mt-4 flex flex-col gap-5">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Volume2 className="h-4 w-4 text-sky-200" />
                    <span className="text-sm font-medium text-white">Sound Effects</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.sfxEnabled}
                    onClick={() => toggle('sfxEnabled')}
                    className={`relative h-7 w-12 rounded-full transition-colors ${
                      settings.sfxEnabled ? 'bg-cyan-500' : 'bg-white/15'
                    }`}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        settings.sfxEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                {settings.sfxEnabled && (
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.sfxVolume}
                    aria-label="Sound effects volume"
                    onChange={(e) =>
                      onChange({ ...settings, sfxVolume: Number(e.target.value) })
                    }
                    className="mt-3 w-full accent-cyan-400"
                  />
                )}
              </div>

              <div className="border-t border-white/8 pt-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Music className="h-4 w-4 text-violet-200" />
                    <span className="text-sm font-medium text-white">Background Music</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.musicEnabled}
                    onClick={() => toggle('musicEnabled')}
                    className={`relative h-7 w-12 rounded-full transition-colors ${
                      settings.musicEnabled ? 'bg-cyan-500' : 'bg-white/15'
                    }`}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        settings.musicEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                {settings.musicEnabled && (
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.musicVolume}
                    aria-label="Music volume"
                    onChange={(e) =>
                      onChange({ ...settings, musicVolume: Number(e.target.value) })
                    }
                    className="mt-3 w-full accent-violet-400"
                  />
                )}
              </div>
            </div>
          </section>

          {/* Controls & Visuals */}
          <section className="glass-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold tracking-wider text-cyan-200/85 uppercase">
              Experience
            </h2>

            <div className="mt-4 flex flex-col divide-y divide-white/8">
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <Smartphone className="h-4 w-4 text-sky-200" />
                  <div>
                    <div className="text-sm font-medium text-white">Vibration</div>
                    <div className="text-xs text-slate-400">
                      Haptic feedback on supported phones
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.vibrationEnabled}
                  onClick={() => toggle('vibrationEnabled')}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    settings.vibrationEnabled ? 'bg-cyan-500' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      settings.vibrationEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <Eye className="h-4 w-4 text-cyan-200" />
                  <div>
                    <div className="text-sm font-medium text-white">Color Symbols</div>
                    <div className="text-xs text-slate-400">
                      Show subtle geometric marks inside liquids
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.colorBlindSymbols}
                  onClick={() => toggle('colorBlindSymbols')}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    settings.colorBlindSymbols ? 'bg-cyan-500' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      settings.colorBlindSymbols ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <Snowflake className="h-4 w-4 text-sky-200" />
                  <div>
                    <div className="text-sm font-medium text-white">Calm Background</div>
                    <div className="text-xs text-slate-400">
                      Pause falling snow to save phone battery
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.reduceSnow}
                  onClick={() => toggle('reduceSnow')}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    settings.reduceSnow ? 'bg-cyan-500' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      settings.reduceSnow ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* Phone App Installation */}
          <section className="glass-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold tracking-wider text-cyan-200/85 uppercase">
              Mobile & Offline Play
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300/80">
              Install WATER MASTER on your iPhone, iPad, Samsung, Redmi, Poco, or desktop for
              full-screen play without browser bars.
            </p>
            <div className="mt-4">
              <PWAInstallButton />
            </div>
          </section>

          {/* Data Reset */}
          <section className="glass-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold tracking-wider text-rose-300/85 uppercase">
              Saved Progress
            </h2>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="glass-button mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-rose-400/25 py-3 text-sm font-medium text-rose-200 hover:bg-rose-500/15"
              >
                <RotateCcw className="h-4 w-4" />
                Reset All Progress
              </button>
            ) : (
              <div className="mt-3 rounded-xl border border-rose-400/30 bg-rose-950/40 p-4">
                <p className="text-xs leading-relaxed text-rose-100">
                  This clears all unlocked levels, stars, coins, achievements, and themes stored on
                  this device.
                </p>
                <div className="mt-3 flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="glass-button flex-1 rounded-xl py-2.5 text-xs font-medium text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetProgress();
                    }}
                    className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    Confirm Reset
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
