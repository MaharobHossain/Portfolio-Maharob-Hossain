import { useState } from 'react';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Project } from '../types';
import { cn } from '../utils/cn';
import { ProjectCardMedia } from './ProjectCardMedia';
import { ParallaxCard } from './ui/ParallaxCard';

interface ProjectCardProps {
  project: Project;
  featuredLayout?: boolean;
  parallaxOffset?: number;
}

export function ProjectCard({
  project,
  featuredLayout = false,
  parallaxOffset = 8,
}: ProjectCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const detailPath = `/projects/${project.slug}`;

  return (
    <ParallaxCard
      parallaxOffset={parallaxOffset}
      tiltStrength={featuredLayout ? 1.2 : 1.8}
      className="h-full"
    >
      <article
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          'group flex h-full flex-col overflow-hidden rounded-3xl border border-[#24242b] bg-[#141418] transition-colors duration-300 hover:border-[#ff5a1f]/70',
          featuredLayout && 'lg:grid lg:grid-cols-12',
        )}
      >
        <Link
          to={detailPath}
          className={cn(
            'relative block w-full shrink-0 overflow-hidden bg-[#1b1b22] text-left focus-visible:outline-none',
            featuredLayout
              ? 'h-64 sm:h-72 lg:col-span-6 lg:h-[360px]'
              : 'h-60 sm:h-64',
          )}
        >
          <ProjectCardMedia project={project} isHovered={isHovered} />
        </Link>

        <div
          className={cn(
            'flex flex-1 flex-col justify-between p-6 sm:p-7',
            featuredLayout && 'lg:col-span-6 lg:p-8',
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <Link to={detailPath} className="text-left focus-visible:outline-none">
                <h3 className="font-display text-3xl leading-none text-white transition-colors group-hover:text-[#ff5a1f] sm:text-4xl">
                  {project.title}
                </h3>
              </Link>
              <Link
                to={detailPath}
                aria-label={`Open ${project.title} page`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#2a2a33] text-neutral-300 transition-colors group-hover:border-[#ff5a1f] group-hover:bg-[#ff5a1f] group-hover:text-white"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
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

            <Link
              to={detailPath}
              className="ml-auto text-xs font-medium text-neutral-300 underline-offset-4 hover:text-[#ff5a1f] hover:underline"
            >
              View Project
            </Link>
          </div>
        </div>
      </article>
    </ParallaxCard>
  );
}
