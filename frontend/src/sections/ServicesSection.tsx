import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ServiceDetailModal } from '../components/ServiceDetailModal';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { ParallaxCard } from '../components/ui/ParallaxCard';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ServiceVisual } from '../components/ui/ServiceIcon';
import { ServiceItem } from '../types';

interface ServicesSectionProps {
  services: ServiceItem[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  showViewAll?: boolean;
}

export function ServicesSection({
  services,
  isLoading,
  error,
  onRetry,
  showViewAll = true,
}: ServicesSectionProps) {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const navigate = useNavigate();

  const displayedServices = showViewAll ? services.slice(0, 6) : services;

  return (
    <section
      id="services"
      className="dark-grid-bg border-b border-[#24242b] bg-[#09090B] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Services"
                title="What I Can Help You With"
              />
            </div>
            <div className="lg:col-span-5 lg:justify-self-end">
              <p className="text-sm leading-relaxed text-neutral-400 sm:text-base">
                From strategy to production deployment, I craft tailored full-stack web apps and
                Shopify experiences built for clarity and scale.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {showViewAll && (
                  <Link
                    to="/services"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#ff5a1f] hover:text-white"
                  >
                    <span>Explore Services</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
                <Link
                  to="/contact"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#ff5a1f] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#e14a12]"
                >
                  <span>Contact Me</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-12">
          {isLoading ? (
            <div className="flex h-48 items-center justify-center rounded-3xl border border-[#24242b] bg-[#141418]">
              <LoadingSpinner />
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={onRetry} dark />
          ) : displayedServices.length === 0 ? (
            <div className="rounded-3xl border border-[#24242b] bg-[#141418] p-8 text-center text-sm text-neutral-400">
              No published services are currently listed.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {displayedServices.map((service, index) => (
                <Reveal key={service.id} delay={index * 0.05}>
                  <ParallaxCard parallaxOffset={index % 2 === 0 ? 12 : -12} className="h-full">
                    <button
                      type="button"
                      onClick={() => setSelectedService(service)}
                      className="group flex h-full w-full flex-col justify-between rounded-3xl border border-[#24242b] bg-[#141418] p-6 text-left transition-colors hover:border-[#ff5a1f]/80 sm:p-7"
                    >
                      <div>
                        <div className="mb-6 h-0.5 w-full rounded-full bg-[#24242b] transition-colors group-hover:bg-[#ff5a1f]">
                          <div className="h-full w-16 rounded-full bg-[#ff5a1f]" />
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#26262C] bg-[#0e0e12] text-[#ff5a1f]">
                            <ServiceVisual
                              iconOrImage={service.icon_or_image}
                              title={service.title}
                              className="h-5 w-5"
                            />
                          </div>
                          <span className="font-mono text-xs text-neutral-500">
                            #{String(index + 1).padStart(2, '0')}
                          </span>
                        </div>

                        <p className="mt-6 font-mono text-xs text-[#ff5a1f]">
                          {service.features?.[0] || 'Engineering Service'}
                        </p>
                        <h3 className="font-display mt-1.5 text-3xl leading-none text-white sm:text-4xl">
                          {service.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                          {service.short_description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#24242b] pt-4 text-xs font-medium text-neutral-300">
                        <span>View Service Details</span>
                        <ArrowUpRight className="h-4 w-4 text-[#ff5a1f] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </button>
                  </ParallaxCard>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onInquire={() => navigate('/contact')}
      />
    </section>
  );
}
