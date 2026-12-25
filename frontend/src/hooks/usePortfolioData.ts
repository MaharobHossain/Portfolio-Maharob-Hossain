import { useCallback, useEffect, useState } from 'react';
import { projectService } from '../services/projectService';
import { testimonialService } from '../services/testimonialService';
import { Project, Testimonial } from '../types';
import { extractApiError } from '../utils/format';

interface PortfolioDataState {
  projects: Project[];
  testimonials: Testimonial[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function usePortfolioData(): PortfolioDataState {
  const [projects, setProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [projectsResult, testimonialsResult] = await Promise.allSettled([
        projectService.list({ page_size: 50 }),
        testimonialService.list({ page_size: 50 }),
      ]);

      if (projectsResult.status === 'fulfilled') {
        setProjects(projectsResult.value.results);
      } else {
        setError(
          extractApiError(
            projectsResult.reason,
            'Projects will be available very soon.',
          ),
        );
      }

      if (testimonialsResult.status === 'fulfilled') {
        setTestimonials(testimonialsResult.value.results);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  return {
    projects,
    testimonials,
    isLoading,
    error,
    refetch: fetchAll,
  };
}
