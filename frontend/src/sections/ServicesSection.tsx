import { ArrowUpRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ParallaxCard } from '../components/ui/ParallaxCard';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { CURATED_SERVICES } from '../data/services';

interface ServicesSectionProps {
  showViewAll?: boolean;
}

export function ServicesSection({ showViewAll = true }: ServicesSectionProps) {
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
                From strategy to production deployment, I craft tailored full-stack platforms,
                AI SaaS products, and custom Shopify experiences built for clarity and scale.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {showViewAll && (
                  <Link
                    to="/services"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#ff5a1f] px-5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                  >
                    <span>Explore Services</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
                <Link
                  to="/contact"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#ff5a1f] px-5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                >
                  <span>Contact Me</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 items-stretch gap-3 sm:gap-5 lg:grid-cols-4">
          {CURATED_SERVICES.map((service, index) => {
            const Icon = service.icon;
            return (
              <Reveal key={service.id} delay={index * 0.05} className="h-full min-w-0">
                <ParallaxCard
                  parallaxOffset={index % 2 === 0 ? 10 : -10}
                  tiltStrength={1.6}
                  className="h-full"
                >
                  <article className="group flex h-full min-w-0 flex-col justify-between rounded-2xl border border-[#24242b] bg-[#141418] p-3.5 transition-colors hover:border-[#ff5a1f]/80 sm:rounded-3xl sm:p-5 xl:p-6">
                    <div className="flex flex-1 flex-col">
                      <div className="mb-3.5 h-0.5 w-full rounded-full bg-[#24242b] transition-colors group-hover:bg-[#ff5a1f] sm:mb-5">
                        <div className="h-full w-10 rounded-full bg-[#ff5a1f] sm:w-14" />
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#26262C] bg-[#0e0e12] text-[#ff5a1f] sm:h-11 sm:w-11">
                          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                        </div>
                        <span className="font-mono text-[10px] text-neutral-500 sm:text-xs">
                          #{String(index + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <h3 className="font-display mt-3.5 text-xl leading-[1.08] text-white sm:mt-5 sm:text-2xl xl:text-[27px]">
                        {service.title}
                      </h3>

                      <p className="mt-2 text-[11px] leading-relaxed text-neutral-400 sm:mt-2.5 sm:text-xs lg:text-[13px]">
                        {service.description}
                      </p>

                      <ul className="mt-3.5 space-y-1.5 sm:mt-4 sm:space-y-2">
                        {service.deliverables.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-1.5 text-[11px] leading-snug text-neutral-200 sm:gap-2 sm:text-xs"
                          >
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#ff5a1f] sm:h-3.5 sm:w-3.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 border-t border-[#24242b] pt-3 sm:mt-6 sm:pt-4">
                      <Link
                        to="/contact"
                        className="group/btn inline-flex items-center gap-1.5 text-[11px] font-semibold text-white underline decoration-[#ff5a1f] decoration-2 underline-offset-[5px] transition-colors hover:text-[#ff5a1f] sm:text-xs"
                      >
                        <span>{service.ctaLabel}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#ff5a1f] transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                      </Link>
                    </div>
                  </article>
                </ParallaxCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
