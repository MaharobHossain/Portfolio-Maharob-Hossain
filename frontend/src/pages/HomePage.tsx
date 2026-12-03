import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { PublicLayout } from '../layouts/PublicLayout';
import { AboutSection } from '../sections/AboutSection';
import { CtaBannerSection } from '../sections/CtaBannerSection';
import { HeroSection } from '../sections/HeroSection';
import { ProjectsSection } from '../sections/ProjectsSection';
import { ServicesSection } from '../sections/ServicesSection';
import { TestimonialsSection } from '../sections/TestimonialsSection';

export function HomePage() {
  useDocumentTitle('Maharob Hossain — Full-Stack Developer & Shopify Expert');
  const { projects, services, testimonials, isLoading, error, refetch } = usePortfolioData();

  return (
    <PublicLayout>
      <HeroSection />
      <AboutSection />
      <ProjectsSection
        projects={projects}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
      />
      <ServicesSection
        services={services}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        showViewAll
      />
      <TestimonialsSection testimonials={testimonials} isLoading={isLoading} />
      <CtaBannerSection />
    </PublicLayout>
  );
}
