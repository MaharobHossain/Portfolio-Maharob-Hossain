import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Layers,
  X,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { GalleryScrollFrame } from '../components/GalleryScrollFrame';
import { ThreeSceneCanvas } from '../components/three/ThreeSceneCanvas';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { ParallaxCard } from '../components/ui/ParallaxCard';
import { Reveal } from '../components/ui/Reveal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PublicLayout } from '../layouts/PublicLayout';
import { CtaBannerSection } from '../sections/CtaBannerSection';
import { projectService } from '../services/projectService';
import { Project } from '../types';
import { extractApiError } from '../utils/format';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useDocumentTitle(
    project ? `${project.title} — Maharob Hossain` : 'Project Details — Maharob Hossain',
  );

  const loadProject = async () => {
    if (!slug) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await projectService.getBySlugOrId(slug);
      setProject(data);
    } catch (err) {
      setError(extractApiError(err, 'Project could not be found or is unavailable.'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadProject();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const gallery = project?.gallery_images || [];
  const activeLightboxImage =
    lightboxIndex !== null && gallery[lightboxIndex] ? gallery[lightboxIndex] : null;

  return (
    <PublicLayout>
      <section className="relative overflow-hidden border-b border-[#24242b] bg-[#09090B] pb-20 pt-28 sm:pb-24 sm:pt-36">
        <ThreeSceneCanvas showMesh className="opacity-45" />

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-sm font-medium text-neutral-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>All Projects</span>
            </Link>

            <Link
              to="/contact"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#ff5a1f] px-5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
            >
              <span>Discuss a Similar Project</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="flex h-72 items-center justify-center rounded-3xl border border-[#24242b] bg-[#141418]">
              <LoadingSpinner className="h-8 w-8" />
            </div>
          ) : error || !project ? (
            <div className="space-y-6">
              <ErrorState
                message={error || 'Project not found.'}
                onRetry={loadProject}
                dark
              />
              <div className="text-center">
                <Link
                  to="/projects"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#ff5a1f] px-6 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Browse All Projects</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {/* 1. Project Hero Header */}
              <Reveal>
                <div className="space-y-5">
                  <h1 className="font-display-section text-white">{project.title}</h1>

                  <p className="max-w-3xl text-base leading-relaxed text-neutral-300 sm:text-xl">
                    {project.short_description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {project.live_demo_url && (
                      <a
                        href={project.live_demo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-12 items-center gap-2 rounded-full bg-[#ff5a1f] px-7 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                      >
                        <ExternalLink className="h-4 w-4" />
                        <span>Open Live Demo</span>
                      </a>
                    )}
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-12 items-center gap-2 rounded-full bg-[#ff5a1f] px-7 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                      >
                        <Github className="h-4 w-4" />
                        <span>View Source on GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </Reveal>

              {/* 2. Cover Image (if added) */}
              {project.cover_image && (
                <Reveal delay={0.06}>
                  <ParallaxCard parallaxOffset={8} tiltStrength={1.2}>
                    <div className="overflow-hidden rounded-3xl border border-[#26262C] bg-[#141418] p-2 sm:p-3">
                      <img
                        src={project.cover_image}
                        alt={project.title}
                        className="max-h-[540px] w-full rounded-2xl object-cover"
                      />
                    </div>
                  </ParallaxCard>
                </Reveal>
              )}

              {/* 3. Video Walkthrough (only shown when video_url exists) */}
              {project.video_url && (
                <Reveal delay={0.08}>
                  <div className="overflow-hidden rounded-3xl border border-[#26262C] bg-[#141418] p-2 sm:p-3">
                    <video
                      src={project.video_url}
                      controls
                      playsInline
                      preload="metadata"
                      className="max-h-[560px] w-full rounded-2xl bg-black"
                    />
                  </div>
                </Reveal>
              )}

              {/* 4. Project Gallery directly below Video (only shown when gallery has images) */}
              {gallery.length > 0 && (
                <Reveal delay={0.1}>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {gallery.map((img, idx) => {
                      const isFullSpan = gallery.length % 2 === 1 && idx === 0;
                      return (
                        <ParallaxCard
                          key={`${img.image_url}-${idx}`}
                          className={isFullSpan ? 'md:col-span-2' : ''}
                          parallaxOffset={isFullSpan ? 4 : idx % 2 === 0 ? 6 : -6}
                          tiltStrength={isFullSpan ? 0.6 : 1.2}
                        >
                          <GalleryScrollFrame
                            image={img}
                            index={idx}
                            projectTitle={project.title}
                            fullWidth={isFullSpan}
                            onExpand={() => setLightboxIndex(idx)}
                          />
                        </ParallaxCard>
                      );
                    })}
                  </div>
                </Reveal>
              )}

              {/* 5. Overview + Tech Stack Sidebar */}
              <div className="grid gap-8 lg:grid-cols-12">
                <Reveal className="lg:col-span-8">
                  <div className="rounded-3xl border border-[#24242b] bg-[#141418] p-6 sm:p-8 lg:p-10">
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#ff5a1f]">
                      Project Overview
                    </p>
                    <h2 className="font-display mt-2 text-3xl text-white sm:text-4xl">
                      Architecture &amp; Details
                    </h2>
                    <div className="mt-5 whitespace-pre-line text-sm leading-relaxed text-neutral-300 sm:text-base">
                      {project.full_description}
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={0.08} className="lg:col-span-4">
                  <div className="space-y-6 rounded-3xl border border-[#24242b] bg-[#141418] p-6 sm:p-7">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#ff5a1f]">
                        <Layers className="h-4 w-4" />
                        <span>Tech Stack</span>
                      </div>

                      {project.technologies.length > 0 ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {project.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-[#26262C] bg-[#0e0e12] px-3.5 py-1.5 font-mono text-xs text-neutral-200"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-3 text-sm text-neutral-400">Custom web engineering</p>
                      )}
                    </div>

                    <div className="border-t border-[#24242b] pt-5">
                      <p className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-400">
                        Project Links
                      </p>
                      <div className="mt-3 flex flex-col gap-2.5">
                        {project.live_demo_url && (
                          <a
                            href={project.live_demo_url}
                            target="_blank"
                            rel="noreferrer"
                            className="group/link inline-flex h-10 items-center justify-between rounded-xl bg-[#ff5a1f] px-4 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                          >
                            <span>Live Website</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {project.github_url && (
                          <a
                            href={project.github_url}
                            target="_blank"
                            rel="noreferrer"
                            className="group/link inline-flex h-10 items-center justify-between rounded-xl bg-[#ff5a1f] px-4 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                          >
                            <span>GitHub Repository</span>
                            <Github className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <Link
                          to="/contact"
                          className="inline-flex h-10 items-center justify-between rounded-xl bg-[#ff5a1f] px-4 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                        >
                          <span>Request Similar Build</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5">
                    <Link
                      to="/projects"
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#ff5a1f] px-5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                    >
                      <span>View All Projects</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Reveal>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Fullscreen Screenshot Lightbox */}
      {activeLightboxImage && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/95 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between gap-4 pb-4">
            <p className="truncate font-mono text-xs text-neutral-300 sm:text-sm">
              {activeLightboxImage.caption || `Screenshot ${(lightboxIndex ?? 0) + 1}`}
            </p>
            <div className="flex items-center gap-2">
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev - 1 + gallery.length) % gallery.length,
                      )
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:border-[#ff5a1f]"
                    aria-label="Previous screenshot"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % gallery.length,
                      )
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:border-[#ff5a1f]"
                    aria-label="Next screenshot"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black hover:bg-[#ff5a1f] hover:text-white"
                aria-label="Close lightbox"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto rounded-2xl border border-white/10 bg-[#0d0d11] p-2 sm:p-4">
            <img
              src={activeLightboxImage.image_url}
              alt={activeLightboxImage.caption || 'Expanded screenshot'}
              className="mx-auto block h-auto w-full max-w-5xl rounded-xl"
            />
          </div>
        </div>
      )}

      <CtaBannerSection />
    </PublicLayout>
  );
}
