import type { AudioSettings } from '../types/game';

/**
 * Pure Web Audio API procedural audio engine for WATER MASTER.
 * Works offline on iOS Safari, Chrome Android (Samsung/Redmi/Poco), and Desktop.
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private settings: AudioSettings = {
    sfxEnabled: true,
    musicEnabled: true,
    sfxVolume: 0.72,
    musicVolume: 0.35,
    vibrationEnabled: true,
    colorBlindSymbols: false,
    reduceSnow: false,
  };

  public configure(settings: AudioSettings): void {
    const wasMusic = this.settings.musicEnabled;
    this.settings = { ...settings };
    if (!settings.musicEnabled && wasMusic) {
      this.stopMusic();
    } else if (settings.musicEnabled && this.ctx && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  /** Must be called on first user gesture to satisfy iOS Safari / Chrome autoplay policy */
  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.createNoiseBuffer();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.settings.musicEnabled && this.musicTimer === null) {
        this.startMusicLoop();
      }
    } catch {
      // Gracefully ignore audio restriction errors
    }
  }

  private createNoiseBuffer(): void {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.4;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink-ish noise for realistic liquid texture
      data[i] = (lastOut + 0.08 * white) / 1.08;
      lastOut = data[i];
      data[i] *= 3.2;
    }
    this.noiseBuffer = buffer;
  }

  public vibrate(pattern: number | number[]): void {
    if (!this.settings.vibrationEnabled) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Vibration unavailable on iOS Safari / desktop — ignore safely
    }
  }

  public playClick(): void {
    if (!this.settings.sfxEnabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);

    const vol = Math.max(0.01, this.settings.sfxVolume * 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playSelect(): void {
    if (!this.settings.sfxEnabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);

    const vol = Math.max(0.01, this.settings.sfxVolume * 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
    this.vibrate(10);
  }

  public playInvalid(): void {
    if (!this.settings.sfxEnabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.14);

    const vol = Math.max(0.01, this.settings.sfxVolume * 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
    this.vibrate([18, 25, 18]);
  }

  /** Realistic sweeping filtered water pour + subtle bubble glugs */
  public playPour(segments: number, fillRatioAfter: number): void {
    if (!this.settings.sfxEnabled) return;
    this.unlock();
    if (!this.ctx || !this.noiseBuffer) return;

    const now = this.ctx.currentTime;
    const dur = Math.min(0.75, 0.34 + segments * 0.1);
    const vol = Math.max(0.01, this.settings.sfxVolume * 0.24);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const baseFreq = 340 + (1 - fillRatioAfter) * 60;
    const endFreq = 620 + fillRatioAfter * 460;
    filter.frequency.setValueAtTime(baseFreq, now);
    filter.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    filter.Q.value = 3.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.06);
    gain.gain.setValueAtTime(vol * 0.85, now + dur * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.04);

    // Subtle rising resonant bubble drops
    const drops = Math.min(4, Math.max(2, segments + 1));
    for (let i = 0; i < drops; i++) {
      const t = now + 0.05 + (i / drops) * (dur * 0.78);
      const bOsc = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      bOsc.type = 'sine';
      const f = 380 + fillRatioAfter * 280 + i * 75;
      bOsc.frequency.setValueAtTime(f, t);
      bOsc.frequency.exponentialRampToValueAtTime(f * 1.48, t + 0.065);
      bGain.gain.setValueAtTime(0.001, t);
      bGain.gain.linearRampToValueAtTime(vol * 0.32, t + 0.012);
      bGain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      bOsc.connect(bGain);
      bGain.connect(this.ctx.destination);
      bOsc.start(t);
      bOsc.stop(t + 0.08);
    }

    this.vibrate(14);
  }

  public playBottleComplete(): void {
    if (!this.settings.sfxEnabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6 crystalline chord
    const vol = Math.max(0.01, this.settings.sfxVolume * 0.16);

    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });

    this.vibrate([16, 30, 22]);
  }

  public playVictory(): void {
    if (!this.settings.sfxEnabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const melody = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    const vol = Math.max(0.01, this.settings.sfxVolume * 0.18);

    melody.forEach((freq, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.085;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === melody.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.76);
    });

    this.vibrate([25, 45, 35, 45, 60]);
  }

  public playAchievement(): void {
    if (!this.settings.sfxEnabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [587.33, 880, 1174.66];
    const vol = Math.max(0.01, this.settings.sfxVolume * 0.16);
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  /** Calm ambient winter celesta/pad loop */
  private startMusicLoop(): void {
    if (this.musicTimer !== null) return;
    // Serene pentatonic winter progression (D minor / F major ambient)
    const progression = [
      [293.66, 349.23, 440.0],
      [261.63, 329.63, 392.0],
      [220.0, 293.66, 349.23],
      [196.0, 261.63, 329.63],
    ];
    const topNotes = [587.33, 523.25, 440.0, 659.25, 523.25, 392.0, 440.0, 587.33];

    const tick = () => {
      if (!this.settings.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const chord = progression[Math.floor(this.musicStep / 2) % progression.length];
      const vol = Math.max(0.002, this.settings.musicVolume * 0.055);

      if (this.musicStep % 2 === 0) {
        chord.forEach((freq) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.0005, now);
          gain.gain.linearRampToValueAtTime(vol, now + 0.9);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + 4.4);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 4.5);
        });
      }

      // Soft high crystal celesta chime
      const chimeFreq = topNotes[this.musicStep % topNotes.length];
      const cOsc = this.ctx.createOscillator();
      const cGain = this.ctx.createGain();
      cOsc.type = 'sine';
      cOsc.frequency.setValueAtTime(chimeFreq, now + 0.3);
      cGain.gain.setValueAtTime(0.0005, now + 0.3);
      cGain.gain.linearRampToValueAtTime(vol * 1.15, now + 0.38);
      cGain.gain.exponentialRampToValueAtTime(0.0005, now + 2.4);
      cOsc.connect(cGain);
      cGain.connect(this.ctx.destination);
      cOsc.start(now + 0.3);
      cOsc.stop(now + 2.5);

      this.musicStep++;
    };

    tick();
    this.musicTimer = window.setInterval(tick, 2600);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioEngine = new AudioEngine();
