import { useCallback, useEffect, useRef } from 'react';
import { MotionValue } from 'framer-motion';

const TOTAL_FRAMES = 190;

function getFramePath(index: number): string {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, index));
  return `/hero-frames/frame_${String(clamped).padStart(4, '0')}.jpg`;
}

interface HeroVideoSequenceProps {
  scrollProgress: MotionValue<number>;
}

export function HeroVideoSequence({ scrollProgress }: HeroVideoSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Array<HTMLImageElement | null>>(new Array(TOTAL_FRAMES).fill(null));
  const currentFrameRef = useRef(0);
  const targetFrameRef = useRef(0);

  const drawFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pick requested frame or closest already-loaded frame so canvas never flickers
    let img = imagesRef.current[frameIndex];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < TOTAL_FRAMES; offset += 1) {
        const back = imagesRef.current[frameIndex - offset];
        if (back && back.complete && back.naturalWidth > 0) {
          img = back;
          break;
        }
        const fwd = imagesRef.current[frameIndex + offset];
        if (fwd && fwd.complete && fwd.naturalWidth > 0) {
          img = fwd;
          break;
        }
      }
    }
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const scale = Math.max(cw / iw, ch / ih);
    const drawW = iw * scale;
    const drawH = ih * scale;
    const dx = (cw - drawW) / 2;
    // Slight upper bias so Maharob's face and sunglasses remain clearly framed on mobile & desktop
    const dy = (ch - drawH) * 0.25;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, drawW, drawH);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateCanvasSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      drawFrame(Math.round(currentFrameRef.current));
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    // Load frame 1 immediately, then progressively load all remaining 189 frames
    let cancelled = false;
    const loadSingleFrame = (idx: number) =>
      new Promise<void>((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.src = getFramePath(idx + 1);
        img.onload = () => {
          imagesRef.current[idx] = img;
          if (idx === 0 || Math.abs(idx - targetFrameRef.current) < 3) {
            drawFrame(Math.round(currentFrameRef.current));
          }
          resolve();
        };
        img.onerror = () => resolve();
      });

    const preloadSequentially = async () => {
      await loadSingleFrame(0);
      drawFrame(0);

      // Load keyframes first (every 6th frame) so fast initial scrolls stay crisp
      for (let i = 1; i < TOTAL_FRAMES; i += 6) {
        if (cancelled) return;
        await loadSingleFrame(i);
      }

      // Then fill in all intermediate frames in parallel batches
      const batchSize = 8;
      for (let i = 1; i < TOTAL_FRAMES; i += batchSize) {
        if (cancelled) return;
        const batch: Promise<void>[] = [];
        for (let j = i; j < Math.min(i + batchSize, TOTAL_FRAMES); j += 1) {
          if (!imagesRef.current[j]) {
            batch.push(loadSingleFrame(j));
          }
        }
        if (batch.length > 0) {
          await Promise.all(batch);
        }
      }
    };

    void preloadSequentially();

    // Smooth interpolation loop linking scroll progress + subtle idle drift
    const unsubscribe = scrollProgress.on('change', (latest) => {
      const clamped = Math.max(0, Math.min(1, latest));
      targetFrameRef.current = clamped * (TOTAL_FRAMES - 1);
    });

    let rafId = 0;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (time: number) => {
      const scrollVal = scrollProgress.get();
      // When user is right at top of hero (scroll ~ 0), gently animate frames 0..42 in a smooth loop
      // When user scrolls down, smoothly scrub all the way to frame 190
      let desired = targetFrameRef.current;
      if (!prefersReducedMotion && scrollVal < 0.03) {
        desired = ((Math.sin(time * 0.0012) + 1) / 2) * 38;
      }

      const diff = desired - currentFrameRef.current;
      if (Math.abs(diff) > 0.05) {
        currentFrameRef.current += diff * 0.16;
        drawFrame(Math.round(currentFrameRef.current));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      unsubscribe();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [drawFrame, scrollProgress]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Animated portrait sequence of Maharob Hossain"
      className="h-full w-full object-cover"
    />
  );
}
