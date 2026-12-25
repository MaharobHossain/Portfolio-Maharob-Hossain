import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectCard } from '../components/ProjectCard';
import { CardSkeleton } from '../components/ui/LoadingState';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Project } from '../types';

interface ProjectsSectionProps {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
}

export function ProjectsSection({
  projects,
  isLoading,
  error,
}: ProjectsSectionProps) {
  const homepageProjects = projects.filter((p) => p.show_on_home);
  const leadFeatured =
    homepageProjects.find((p) => p.is_featured) || homepageProjects[0];
  const remainingProjects = leadFeatured
    ? homepageProjects.filter((p) => p.id !== leadFeatured.id)
    : [];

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
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#ff5a1f] px-5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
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
          ) : error || homepageProjects.length === 0 ? (
            <div className="rounded-3xl border border-[#24242b] bg-[#141418] p-10 text-center">
              <p className="font-display text-2xl text-white sm:text-3xl">
                Projects Coming Very Soon
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-neutral-400">
                {error
                  ? 'Featured projects will be added here very soon.'
                  : 'No projects are selected for the homepage yet. Browse all projects using the button above.'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {leadFeatured && (
                <Reveal>
                  <ProjectCard
                    project={leadFeatured}
                    featuredLayout
                    parallaxOffset={6}
                  />
                </Reveal>
              )}

              {remainingProjects.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2">
                  {remainingProjects.map((project, idx) => (
                    <Reveal key={project.id} delay={idx * 0.06}>
                      <ProjectCard
                        project={project}
                        parallaxOffset={idx % 2 === 0 ? 6 : -6}
                      />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
