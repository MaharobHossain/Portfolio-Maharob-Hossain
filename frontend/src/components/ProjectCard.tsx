import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { Project } from '../types';
import { cn } from '../utils/cn';
import { ParallaxCard } from './ui/ParallaxCard';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  featuredLayout?: boolean;
  parallaxOffset?: number;
}

export function ProjectCard({
  project,
  onSelect,
  featuredLayout = false,
  parallaxOffset = 14,
}: ProjectCardProps) {
  return (
    <ParallaxCard parallaxOffset={parallaxOffset} className="h-full">
      <article
        className={cn(
          'group flex h-full flex-col overflow-hidden rounded-3xl border border-[#24242b] bg-[#141418] transition-colors duration-300 hover:border-[#ff5a1f]/70',
          featuredLayout && 'lg:grid lg:grid-cols-12',
        )}
      >
        <button
          type="button"
          onClick={() => onSelect(project)}
          className={cn(
            'relative block w-full overflow-hidden bg-[#1b1b22] text-left focus-visible:outline-none',
            featuredLayout ? 'h-64 sm:h-72 lg:col-span-6 lg:h-full lg:min-h-[320px]' : 'h-56 sm:h-60',
          )}
        >
          {project.cover_image ? (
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
        </button>

        <div
          className={cn(
            'flex flex-1 flex-col justify-between p-6 sm:p-7',
            featuredLayout && 'lg:col-span-6 lg:p-8',
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => onSelect(project)}
                className="text-left focus-visible:outline-none"
              >
                <h3 className="font-display text-3xl leading-none text-white transition-colors group-hover:text-[#ff5a1f] sm:text-4xl">
                  {project.title}
                </h3>
              </button>
              <button
                type="button"
                onClick={() => onSelect(project)}
                aria-label={`View details for ${project.title}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#2a2a33] text-neutral-300 transition-colors group-hover:border-[#ff5a1f] group-hover:bg-[#ff5a1f] group-hover:text-white"
              >
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-neutral-400 sm:text-base">
              {project.short_description}
            </p>

            {project.technologies.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[#26262C] bg-[#0e0e12] px-3 py-1 font-mono text-xs text-neutral-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#24242b] pt-5">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#2a2a33] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-white hover:bg-white hover:text-[#09090B]"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>
            )}

            {project.live_demo_url && (
              <a
                href={project.live_demo_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#ff5a1f] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#e14a12]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Live Demo</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => onSelect(project)}
              className="ml-auto text-xs font-medium text-neutral-400 underline-offset-4 hover:text-white hover:underline"
            >
              Project Details
            </button>
          </div>
        </div>
      </article>
    </ParallaxCard>
  );
}
