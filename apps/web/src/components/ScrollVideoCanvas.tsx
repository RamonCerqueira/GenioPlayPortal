'use client';

import { useEffect, useRef } from 'react';

interface ScrollVideoCanvasProps {
  totalFrames: number;
  storyRef: React.MutableRefObject<{ progress: number; storyProgress: number }>;
}

function frameUrl(index: number, total: number): string {
  const num = String(Math.min(total, Math.max(1, index + 1))).padStart(3, '0');
  return `/images/frames/frame_${num}.webp`;
}

export function ScrollVideoCanvas({ totalFrames, storyRef }: ScrollVideoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || totalFrames <= 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const images: Array<HTMLImageElement | null> = new Array(totalFrames).fill(null);
    const loadedFlags: boolean[] = new Array(totalFrames).fill(false);

    let rafId = 0;
    let currentFrameFloat = 0;
    let lastDrawnIndex = -1;
    let cancelled = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastDrawnIndex = -1;
    };

    const drawFrame = (img: HTMLImageElement) => {
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      const iw = img.naturalWidth || 1280;
      const ih = img.naturalHeight || 720;

      // Full-bleed cover without distortion
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;

      ctx.fillStyle = '#0d0e11';
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    const findNearestLoaded = (targetIdx: number): HTMLImageElement | null => {
      if (loadedFlags[targetIdx] && images[targetIdx]) return images[targetIdx];
      for (let offset = 1; offset < totalFrames; offset++) {
        const prev = targetIdx - offset;
        if (prev >= 0 && loadedFlags[prev] && images[prev]) return images[prev];
        const next = targetIdx + offset;
        if (next < totalFrames && loadedFlags[next] && images[next]) return images[next];
      }
      return null;
    };

    const loadIndex = (idx: number) => {
      if (cancelled || idx < 0 || idx >= totalFrames || images[idx]) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = frameUrl(idx, totalFrames);
      img.onload = () => {
        if (cancelled) return;
        loadedFlags[idx] = true;
        if (idx === 0 && lastDrawnIndex === -1) {
          drawFrame(img);
          lastDrawnIndex = 0;
        }
      };
      images[idx] = img;
    };

    resize();
    window.addEventListener('resize', resize);

    // First Paint instantâneo com poster/frame 1
    const poster = new Image();
    poster.src = '/images/hero-genioplay.jpg';
    poster.onload = () => {
      if (!cancelled && lastDrawnIndex === -1) drawFrame(poster);
    };

    loadIndex(0);
    // Onda 1: frames pares (fluidez imediata)
    for (let i = 2; i < totalFrames; i += 2) loadIndex(i);
    // Onda 2: frames ímpares (interpolação perfeita)
    const secondWave = window.setTimeout(() => {
      if (cancelled) return;
      for (let i = 1; i < totalFrames; i += 2) loadIndex(i);
    }, 300);

    const renderLoop = (now: number) => {
      if (cancelled) return;
      const { storyProgress, progress } = storyRef.current;

      let targetFrame: number;
      if (prefersReduced) {
        targetFrame = Math.min(1, Math.max(0, storyProgress)) * (totalFrames - 1);
      } else if (storyProgress < 0.015 && progress < 0.03) {
        // Respiração suave no topo (ping-pong) — vivo desde o primeiro segundo
        const idleMax = Math.min(22, totalFrames - 1);
        const cycle = (Math.sin(now * 0.0012 - Math.PI / 2) + 1) * 0.5;
        targetFrame = cycle * idleMax;
      } else {
        targetFrame = Math.min(1, Math.max(0, storyProgress)) * (totalFrames - 1);
      }

      // Inércia cinematográfica idêntica ao trampos
      currentFrameFloat += (targetFrame - currentFrameFloat) * 0.14;
      const idx = Math.round(currentFrameFloat);

      if (idx !== lastDrawnIndex) {
        const img = findNearestLoaded(idx);
        if (img) {
          drawFrame(img);
          lastDrawnIndex = idx;
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelled = true;
      window.clearTimeout(secondWave);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafId);
    };
  }, [totalFrames, storyRef]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0d0e11]"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
      {/* Subtle architectural vignette keeping left text crisp & right sculpture dramatic */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#090a0c]/88 via-[#090a0c]/48 to-[#090a0c]/15" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#090a0c]/45 via-transparent to-[#090a0c]/85" />
    </div>
  );
}
