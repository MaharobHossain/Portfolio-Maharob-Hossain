import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { ParallaxCard } from '../components/ui/ParallaxCard';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Testimonial } from '../types';
import { cn } from '../utils/cn';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
  isLoading?: boolean;
}

function getVisibleCardsCount(): number {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

export function TestimonialsSection({
  testimonials,
  isLoading = false,
}: TestimonialsSectionProps) {
  const [visibleCount, setVisibleCount] = useState<number>(getVisibleCardsCount);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const handleResize = () => {
      setVisibleCount(getVisibleCardsCount());
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const needsSlider = testimonials.length > visibleCount;
  const maxIndex = Math.max(0, testimonials.length - visibleCount);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [currentIndex, maxIndex]);

  const handleNext = useCallback(() => {
    if (!needsSlider) return;
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex, needsSlider]);

  const handlePrev = useCallback(() => {
    if (!needsSlider) return;
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex, needsSlider]);

  // Auto-slide 1 card at a time at a random interval between 3 and 5 seconds
  useEffect(() => {
    if (!needsSlider || isPaused) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const delayMs = 3000 + Math.floor(Math.random() * 2001);
    const timer = window.setTimeout(() => {
      handleNext();
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [currentIndex, handleNext, isPaused, needsSlider]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartX.current = null;
    setIsPaused(false);

    if (startX === null || endX === null || !needsSlider) return;
    const diff = startX - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const renderCard = (item: Testimonial, idx: number) => (
    <ParallaxCard parallaxOffset={idx % 2 === 0 ? 10 : -10} className="h-full">
      <article className="flex h-full min-h-[250px] flex-col justify-between rounded-3xl border border-[#24242b] bg-[#141418] p-6 transition-colors hover:border-[#ff5a1f]/70 sm:p-7">
        <div>
          <Quote className="h-6 w-6 text-[#ff5a1f]/80" />
          <p className="mt-4 text-sm leading-relaxed text-neutral-200 sm:text-base">
            &ldquo;{item.content}&rdquo;
          </p>
        </div>

        <div className="mt-6 flex items-center gap-3.5 border-t border-[#24242b] pt-5">
          {item.profile_image ? (
            <img
              src={item.profile_image}
              alt={item.client_name}
              className="h-11 w-11 shrink-0 rounded-full border border-[#26262C] object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ff5a1f] font-display text-xl text-white">
              {item.client_name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {item.client_name}
            </p>
            <p className="truncate text-xs text-neutral-400">
              {item.client_designation}
              {item.company_name ? ` · ${item.company_name}` : ''}
            </p>
          </div>
        </div>
      </article>
    </ParallaxCard>
  );

  return (
    <section
      id="testimonials"
      className="border-b border-[#24242b] bg-[#0d0d11] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Testimonials"
              title="Client Feedback"
              description="Verified client and collaborator perspectives published dynamically from the portfolio Admin Dashboard."
            />

            <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
              {needsSlider && (
                <div className="hidden items-center gap-2 sm:flex">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous testimonial"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#26262C] bg-[#141418] text-white transition-colors hover:border-[#ff5a1f] hover:bg-[#ff5a1f]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next testimonial"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#26262C] bg-[#141418] text-white transition-colors hover:border-[#ff5a1f] hover:bg-[#ff5a1f]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}

              <Link
                to="/contact"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#26262C] bg-[#141418] px-5 text-sm font-medium text-white transition-colors hover:border-[#ff5a1f]"
              >
                <span>Work With Me</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="mt-12">
          {isLoading ? (
            <div className="flex h-44 items-center justify-center rounded-3xl border border-[#24242b] bg-[#141418]">
              <LoadingSpinner />
            </div>
          ) : testimonials.length === 0 ? (
            <Reveal>
              <div className="rounded-3xl border border-[#24242b] bg-[#141418] p-8 text-center sm:p-10">
                <Quote className="mx-auto h-7 w-7 text-[#ff5a1f]" />
                <p className="mt-4 text-base font-medium text-white">
                  Verified Client Testimonials Coming Soon
                </p>
                <p className="mx-auto mt-2 max-w-xl text-sm text-neutral-400">
                  Only genuine client feedback added and published via the Admin Dashboard appears
                  here — no placeholder or fabricated reviews are shown.
                </p>
              </div>
            </Reveal>
          ) : !needsSlider ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 0.06}>
                  {renderCard(item, idx)}
                </Reveal>
              ))}
            </div>
          ) : (
            <div
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative"
            >
              <div className="overflow-hidden py-2">
                <motion.div
                  animate={{ x: `-${(currentIndex * 100) / visibleCount}%` }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="-mx-3 flex items-stretch"
                >
                  {testimonials.map((item, idx) => (
                    <div
                      key={item.id}
                      className="w-full shrink-0 px-3 md:w-1/2 lg:w-1/3"
                    >
                      {renderCard(item, idx)}
                    </div>
                  ))}
                </motion.div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {Array.from({ length: maxIndex + 1 }).map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      type="button"
                      onClick={() => setCurrentIndex(dotIdx)}
                      aria-label={`Go to testimonial slide ${dotIdx + 1}`}
                      className={cn(
                        'h-2 rounded-full transition-all duration-300',
                        currentIndex === dotIdx
                          ? 'w-7 bg-[#ff5a1f]'
                          : 'w-2 bg-[#2a2a33] hover:bg-neutral-500',
                      )}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2 sm:hidden">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous testimonial"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#26262C] bg-[#141418] text-white transition-colors active:bg-[#ff5a1f]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next testimonial"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#26262C] bg-[#141418] text-white transition-colors active:bg-[#ff5a1f]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>

                <span className="hidden font-mono text-xs text-neutral-500 sm:inline">
                  {String(currentIndex + 1).padStart(2, '0')} /{' '}
                  {String(maxIndex + 1).padStart(2, '0')}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
