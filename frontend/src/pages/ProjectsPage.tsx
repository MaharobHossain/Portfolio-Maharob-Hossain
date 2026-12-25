import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectCard } from '../components/ProjectCard';
import { ThreeSceneCanvas } from '../components/three/ThreeSceneCanvas';
import { CardSkeleton } from '../components/ui/LoadingState';
import { SectionHeading } from '../components/ui/SectionHeading';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PublicLayout } from '../layouts/PublicLayout';
import { CtaBannerSection } from '../sections/CtaBannerSection';
import { projectService } from '../services/projectService';
import { Project } from '../types';
import { extractApiError } from '../utils/format';

export function ProjectsPage() {
  useDocumentTitle('Projects — Maharob Hossain');
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [selectedTech, setSelectedTech] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await projectService.list({ page_size: 100 });
      setProjects(response.results);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load projects.'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadProjects();
  }, []);

  const allTechnologies = [
    'All',
    ...Array.from(new Set(projects.flatMap((project) => project.technologies))).sort(),
  ];

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      !search.trim() ||
      project.title.toLowerCase().includes(search.toLowerCase()) ||
      project.short_description.toLowerCase().includes(search.toLowerCase()) ||
      project.technologies.some((t) => t.toLowerCase().includes(search.toLowerCase()));

    const matchesTech =
      selectedTech === 'All' || project.technologies.includes(selectedTech);

    return matchesSearch && matchesTech;
  });

  return (
    <PublicLayout>
      <section className="relative overflow-hidden border-b border-[#24242b] bg-[#09090B] pb-20 pt-28 sm:pb-24 sm:pt-36">
        <ThreeSceneCanvas showMesh className="opacity-55" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-neutral-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#ff5a1f] px-5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
            >
              <span>Contact Me</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8">
            <SectionHeading
              eyebrow="Portfolio Archive"
              title="All Projects"
              description="Every published project fetched dynamically from the PostgreSQL & Django REST API."
            />
          </div>

          <div className="mt-8 flex flex-col gap-4 border-y border-[#24242b] py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by project or technology..."
                className="h-11 w-full rounded-full border border-[#26262C] bg-[#141418] pl-10 pr-4 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff5a1f] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {allTechnologies.slice(0, 8).map((tech) => (
                <button
                  key={tech}
                  type="button"
                  onClick={() => setSelectedTech(tech)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                    selectedTech === tech
                      ? 'bg-[#ff5a1f] text-white'
                      : 'border border-[#26262C] bg-[#141418] text-neutral-300 hover:border-[#ff5a1f] hover:text-white'
                  }`}
                >
                  {tech}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10">
            {isLoading ? (
              <div className="grid gap-6 md:grid-cols-2">
                <CardSkeleton dark />
                <CardSkeleton dark />
              </div>
            ) : error || filteredProjects.length === 0 ? (
              <div className="rounded-3xl border border-[#24242b] bg-[#141418] p-10 text-center">
                <p className="font-display text-2xl text-white sm:text-3xl">
                  {error ? 'Projects Coming Very Soon' : 'No Matching Projects'}
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-neutral-400">
                  {error
                    ? 'New projects will be added and showcased here very soon.'
                    : 'No projects match your current filter.'}
                </p>
                {error && (
                  <button
                    type="button"
                    onClick={loadProjects}
                    className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-[#ff5a1f] px-5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                  >
                    Refresh
                  </button>
                )}
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {filteredProjects.map((project, idx) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    parallaxOffset={idx % 2 === 0 ? 6 : -6}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <CtaBannerSection />
    </PublicLayout>
  );
}
