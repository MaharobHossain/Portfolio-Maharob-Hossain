import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectDetailModal } from '../components/ProjectDetailModal';
import { ErrorState } from '../components/ui/ErrorState';
import { CardSkeleton } from '../components/ui/LoadingState';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Project } from '../types';

interface ProjectsSectionProps {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function ProjectsSection({
  projects,
  isLoading,
  error,
  onRetry,
}: ProjectsSectionProps) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const featuredProjects = projects.filter((p) => p.is_featured);
  const leadFeatured = featuredProjects[0] || projects[0];
  const remainingProjects = projects.filter((p) => p.id !== leadFeatured?.id).slice(0, 2);

  return (
    <section
      id="projects"
      className="border-b border-[#24242b] bg-[#0d0d11] py-20 text-white sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Selected Work"
              title="Featured Projects"
              description="Full-stack web platforms, React applications, and custom Shopify builds managed dynamically from the portfolio CMS."
            />
            <div className="flex flex-wrap gap-3">
              <Link
                to="/projects"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#ff5a1f] hover:text-white"
              >
                <span>View All Projects</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="mt-12">
          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2">
              <CardSkeleton dark />
              <CardSkeleton dark />
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={onRetry} dark />
          ) : projects.length === 0 ? (
            <div className="rounded-3xl border border-[#24242b] bg-[#141418] p-10 text-center">
              <p className="text-sm text-neutral-400">
                No published projects are available right now.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {leadFeatured && (
                <Reveal>
                  <ProjectCard
                    project={leadFeatured}
                    onSelect={setSelectedProject}
                    featuredLayout
                    parallaxOffset={14}
                  />
                </Reveal>
              )}

              {remainingProjects.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2">
                  {remainingProjects.map((project, idx) => (
                    <Reveal key={project.id} delay={idx * 0.06}>
                      <ProjectCard
                        project={project}
                        onSelect={setSelectedProject}
                        parallaxOffset={idx % 2 === 0 ? 12 : -12}
                      />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
