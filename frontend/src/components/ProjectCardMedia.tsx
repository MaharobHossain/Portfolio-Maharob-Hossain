import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Square } from 'lucide-react';
import { Project } from '../types';

type MediaSlide =
  | { type: 'image'; url: string; caption?: string }
  | { type: 'video'; url: string };

interface ProjectCardMediaProps {
  project: Project;
  isHovered: boolean;
}

export function ProjectCardMedia({ project, isHovered }: ProjectCardMediaProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollDistance, setScrollDistance] = useState(0);
  const [scrollDuration, setScrollDuration] = useState(4);
  const timerRef = useRef<number | null>(null);

  const playlist = useMemo<MediaSlide[]>(() => {
    const items: MediaSlide[] = (project.gallery_images || [])
      .filter((img) => Boolean(img.image_url))
      .map((img) => ({
        type: 'image',
        url: img.image_url,
        caption: img.caption,
      }));

    if (project.video_url) {
      items.push({ type: 'video', url: project.video_url });
    }
    return items;
  }, [project.gallery_images, project.video_url]);

  const hasInteractivePreview = playlist.length > 0;
  const isPreviewing = (isHovered || mobilePreview) && hasInteractivePreview;
  const currentSlide = isPreviewing ? playlist[activeIndex % playlist.length] : null;

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const advanceNext = useCallback(() => {
    clearPendingTimer();
    if (playlist.length <= 1) return;
    setScrollDistance(0);
    setActiveIndex((prev) => (prev + 1) % playlist.length);
  }, [clearPendingTimer, playlist.length]);

  useEffect(() => {
    if (!isPreviewing) {
      clearPendingTimer();
      setActiveIndex(0);
      setScrollDistance(0);
    }
    return () => clearPendingTimer();
  }, [clearPendingTimer, isPreviewing]);

  const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    clearPendingTimer();
    const img = event.currentTarget;
    const container = containerRef.current;
    if (!container || !img.naturalWidth || !img.naturalHeight) return;

    const containerW = container.clientWidth || 400;
    const containerH = container.clientHeight || 260;
    const renderedH = (img.naturalHeight / img.naturalWidth) * containerW;
    const dist = Math.max(0, Math.round(renderedH - containerH));

    if (dist > 14) {
      // Smooth medium speed (~85 px/sec) so full-page screenshots are easy to read
      const duration = Math.min(36, Math.max(4.5, dist / 85));
      setScrollDistance(dist);
      setScrollDuration(duration);
    } else {
      setScrollDistance(0);
      setScrollDuration(0.35);
      if (playlist.length > 1) {
        timerRef.current = window.setTimeout(() => {
          advanceNext();
        }, 2800);
      }
    }
  };

  const handleScrollAnimationComplete = () => {
    if (!isPreviewing || !currentSlide || currentSlide.type !== 'image') return;
    if (scrollDistance <= 14 || playlist.length <= 1) return;
    clearPendingTimer();
    timerRef.current = window.setTimeout(() => {
      advanceNext();
    }, 650);
  };

  const toggleMobilePreview = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setMobilePreview((prev) => !prev);
  };

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden bg-[#141418]">
      {currentSlide ? (
        currentSlide.type === 'video' ? (
          <video
            key={`vid-${currentSlide.url}`}
            src={currentSlide.url}
            autoPlay
            muted
            playsInline
            loop={playlist.length === 1}
            onEnded={advanceNext}
            className="h-full w-full object-cover"
          />
        ) : (
          <motion.img
            key={`img-${activeIndex}-${currentSlide.url}`}
            src={currentSlide.url}
            alt={currentSlide.caption || project.title}
            onLoad={handleImageLoad}
            initial={{ y: 0 }}
            animate={{ y: -scrollDistance }}
            transition={{
              duration: scrollDistance > 14 ? scrollDuration : 0.25,
              ease: 'linear',
              delay: scrollDistance > 14 ? 0.35 : 0,
            }}
            onAnimationComplete={handleScrollAnimationComplete}
            className="absolute inset-x-0 top-0 block h-auto min-h-full w-full object-cover object-top"
          />
        )
      ) : project.cover_image ? (
        <img
          src={project.cover_image}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="relative flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#191920] via-[#141418] to-[#0d0d11] p-6 transition-transform duration-500 group-hover:scale-[1.02]">
          <div className="h-0.5 w-16 rounded-full bg-[#ff5a1f]" />
          <div className="flex items-center justify-between">
            <span className="rounded-full border border-[#2a2a33] bg-[#09090B]/70 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-neutral-300">
              {project.is_featured ? 'Featured Build' : 'Project'}
            </span>
            <span className="font-mono text-xs text-[#ff5a1f]">
              #{String(project.display_order || 1).padStart(2, '0')}
            </span>
          </div>
          <div>
            <p className="font-display text-4xl leading-none text-white sm:text-5xl">
              {project.title}
            </p>
            <p className="mt-2 font-mono text-xs text-neutral-400">
              {project.technologies.slice(0, 3).join(' · ') || 'Web Application'}
            </p>
          </div>
        </div>
      )}

      {hasInteractivePreview && (
        <button
          type="button"
          onClick={toggleMobilePreview}
          aria-label={mobilePreview ? 'Stop preview' : 'Preview screenshots and video'}
          className="absolute bottom-3 right-3 z-20 inline-flex h-8 items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3 font-mono text-[11px] font-medium text-white backdrop-blur-md transition-colors hover:border-[#ff5a1f] lg:hidden"
        >
          {mobilePreview ? (
            <>
              <Square className="h-3 w-3 fill-[#ff5a1f] text-[#ff5a1f]" />
              <span>Stop</span>
            </>
          ) : (
            <>
              <Play className="h-3 w-3 fill-[#ff5a1f] text-[#ff5a1f]" />
              <span>Preview</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
