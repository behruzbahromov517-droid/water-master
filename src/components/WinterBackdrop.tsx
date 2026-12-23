import React, { useEffect, useRef } from 'react';
import { BACKGROUNDS } from '../data/catalog';
import type { BackgroundThemeId, EffectThemeId } from '../types/game';

interface WinterBackdropProps {
  backgroundId: BackgroundThemeId;
  effectId: EffectThemeId;
  reduceSnow: boolean;
  blur?: boolean;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  color: string;
}

export const WinterBackdrop: React.FC<WinterBackdropProps> = ({
  backgroundId,
  effectId,
  reduceSnow,
  blur = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bg = BACKGROUNDS[backgroundId] || BACKGROUNDS.alpine;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceSnow || prefersReduced) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const palette =
      effectId === 'aurora_dust'
        ? ['#a5f3fc', '#c4b5fd', '#bae6fd', '#f0f9ff']
        : effectId === 'starlight'
          ? ['#e0f2fe', '#ffffff', '#ddd6fe']
          : [bg.snowTint, '#e0f2fe', '#f8fafc'];

    const count = width < 640 ? 34 : 58;
    const flakes: Flake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: effectId === 'starlight' ? 0.9 + Math.random() * 1.9 : 1.1 + Math.random() * 2.5,
      vy: effectId === 'starlight' ? 10 + Math.random() * 20 : 16 + Math.random() * 28,
      vx: -8 + Math.random() * 16,
      alpha: 0.25 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.phase += dt * 0.9;
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.phase) * 14) * dt;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x < -12) f.x = width + 12;
        if (f.x > width + 12) f.x = -12;

        const twinkle =
          effectId === 'starlight' || effectId === 'aurora_dust'
            ? 0.55 + Math.sin(f.phase * 2.4) * 0.45
            : 1;

        ctx.globalAlpha = f.alpha * twinkle;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [effectId, reduceSnow, bg.snowTint]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Winter scenery base gradient fallback */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, #172e58 0%, #0b162d 55%, #060b16 100%)',
        }}
      />
      {/* Generated fine art winter landscape */}
      <img
        src={bg.image}
        alt=""
        referrerPolicy="no-referrer"
        className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ${
          blur ? 'scale-105 brightness-75 saturate-90' : 'scale-[1.02] brightness-95'
        }`}
      />
      {/* Measured atmospheric contrast scrim */}
      <div className="absolute inset-0" style={{ background: bg.scrim }} />
      {/* Subtle frost horizon glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/3"
        style={{
          background:
            'linear-gradient(0deg, rgba(6,13,28,0.88) 0%, rgba(6,13,28,0.22) 60%, transparent 100%)',
        }}
      />
      {/* Lightweight atmospheric snowfall / ice crystals */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
};
