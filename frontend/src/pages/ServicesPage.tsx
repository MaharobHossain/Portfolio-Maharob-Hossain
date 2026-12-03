import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThreeSceneCanvas } from '../components/three/ThreeSceneCanvas';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PublicLayout } from '../layouts/PublicLayout';
import { CtaBannerSection } from '../sections/CtaBannerSection';
import { ServicesSection } from '../sections/ServicesSection';
import { serviceItemService } from '../services/serviceItemService';
import { ServiceItem } from '../types';
import { extractApiError } from '../utils/format';

export function ServicesPage() {
  useDocumentTitle('Services — Maharob Hossain');
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadServices = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await serviceItemService.list({ page_size: 100 });
      setServices(response.results);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load services.'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadServices();
  }, []);

  return (
    <PublicLayout>
      <div className="relative overflow-hidden bg-[#09090B] pt-24">
        <ThreeSceneCanvas showMesh className="opacity-45" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        <ServicesSection
          services={services}
          isLoading={isLoading}
          error={error}
          onRetry={loadServices}
          showViewAll={false}
        />
      </div>

      <CtaBannerSection />
    </PublicLayout>
  );
}
