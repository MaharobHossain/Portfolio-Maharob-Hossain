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
      const [projectsRes, testimonialsRes] = await Promise.all([
        projectService.list({ page_size: 50 }),
        testimonialService.list({ page_size: 50 }),
      ]);
      setProjects(projectsRes.results);
      setTestimonials(testimonialsRes.results);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load portfolio content from server.'));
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
