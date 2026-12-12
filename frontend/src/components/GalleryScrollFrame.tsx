import { useEffect, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { ProjectGalleryImage } from '../types';

interface GalleryScrollFrameProps {
  image: ProjectGalleryImage;
  index: number;
  projectTitle: string;
  fullWidth?: boolean;
  onExpand: () => void;
}

export function GalleryScrollFrame({
  image,
  index,
  projectTitle,
  fullWidth = false,
  onExpand,
}: GalleryScrollFrameProps) {
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isTall, setIsTall] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const pauseResumeTimer = useRef<number | null>(null);

  const checkScrollable = () => {
    const el = scrollBoxRef.current;
    const img = imgRef.current;
    if (!el || !img || !img.naturalWidth || !img.naturalHeight) return;
    const renderedHeight = (img.naturalHeight / img.naturalWidth) * el.clientWidth;
    setIsTall(renderedHeight - el.clientHeight > 24);
  };

  useEffect(() => {
    checkScrollable();
    window.addEventListener('resize', checkScrollable);
    return () => window.removeEventListener('resize', checkScrollable);
  }, [image.image_url, fullWidth]);

  // Smooth medium-speed auto-scroll for tall/full-page screenshots while allowing manual scroll
  useEffect(() => {
    if (!isTall || isInteracting) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();
    let holdUntil = 0;
    const speedPxPerSec = 58; // Comfortable medium scroll speed

    const step = (now: number) => {
      const el = scrollBoxRef.current;
      if (!el) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (now >= holdUntil) {
        const maxScroll = el.scrollHeight - el.clientHeight;
        if (maxScroll > 20) {
          if (el.scrollTop >= maxScroll - 1) {
            el.scrollTop = 0;
            holdUntil = now + 1100;
          } else {
            el.scrollTop += speedPxPerSec * dt;
            if (el.scrollTop >= maxScroll - 1) {
              holdUntil = now + 1100;
            }
          }
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isTall, isInteracting]);

  const pauseTemporarily = () => {
    setIsInteracting(true);
    if (pauseResumeTimer.current !== null) {
      window.clearTimeout(pauseResumeTimer.current);
    }
    pauseResumeTimer.current = window.setTimeout(() => {
      setIsInteracting(false);
    }, 2500);
  };

  useEffect(() => {
    return () => {
      if (pauseResumeTimer.current !== null) {
        window.clearTimeout(pauseResumeTimer.current);
      }
    };
  }, []);

  return (
    <figure className="overflow-hidden rounded-3xl border border-[#24242b] bg-[#141418] p-3">
      <div className="relative">
        <div
          ref={scrollBoxRef}
          onMouseEnter={() => setIsInteracting(true)}
          onMouseLeave={() => setIsInteracting(false)}
          onTouchStart={() => setIsInteracting(true)}
          onTouchEnd={pauseTemporarily}
          onWheel={pauseTemporarily}
          className={`overflow-y-auto rounded-2xl border border-[#26262C] bg-[#0e0e12] ${
            fullWidth ? 'h-72 sm:h-96 md:h-[440px] lg:h-[520px]' : 'h-72 sm:h-80 lg:h-96'
          }`}
        >
          <img
            ref={imgRef}
            src={image.image_url}
            alt={image.caption || `${projectTitle} screenshot ${index + 1}`}
            loading="lazy"
            onLoad={checkScrollable}
            className={isTall ? 'block h-auto w-full' : 'block h-full w-full object-cover'}
          />
        </div>

        <button
          type="button"
          onClick={onExpand}
          aria-label="Expand screenshot"
          className="absolute bottom-3 right-5 z-10 inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-black/80 px-3 font-mono text-[11px] text-white backdrop-blur-md transition-colors hover:border-[#ff5a1f]"
        >
          <Maximize2 className="h-3.5 w-3.5 text-[#ff5a1f]" />
          <span>Expand</span>
        </button>
      </div>
    </figure>
  );
}
