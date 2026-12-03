import { ArrowUpRight, Quote } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LoadingSpinner } from '../components/ui/LoadingState';
import { ParallaxCard } from '../components/ui/ParallaxCard';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Testimonial } from '../types';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
  isLoading?: boolean;
}

export function TestimonialsSection({
  testimonials,
  isLoading = false,
}: TestimonialsSectionProps) {
  return (
    <section
      id="testimonials"
      className="border-b border-[#24242b] bg-[#0d0d11] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Testimonials"
              title="Client Feedback"
              description="Verified client and collaborator perspectives published dynamically from the portfolio Admin Dashboard."
            />
            <Link
              to="/contact"
              className="inline-flex h-11 items-center gap-2 self-start rounded-full border border-[#26262C] bg-[#141418] px-5 text-sm font-medium text-white transition-colors hover:border-[#ff5a1f] sm:self-auto"
            >
              <span>Work With Me</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12">
          {isLoading ? (
            <div className="flex h-44 items-center justify-center rounded-3xl border border-[#24242b] bg-[#141418]">
              <LoadingSpinner />
            </div>
          ) : testimonials.length === 0 ? (
            <Reveal>
              <div className="rounded-3xl border border-[#24242b] bg-[#141418] p-8 text-center sm:p-10">
                <Quote className="mx-auto h-7 w-7 text-[#ff5a1f]" />
                <p className="mt-4 text-base font-medium text-white">
                  Verified Client Testimonials Coming Soon
                </p>
                <p className="mx-auto mt-2 max-w-xl text-sm text-neutral-400">
                  Only genuine client feedback added and published via the Admin Dashboard appears
                  here — no placeholder or fabricated reviews are shown.
                </p>
              </div>
            </Reveal>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 0.06}>
                  <ParallaxCard parallaxOffset={idx % 2 === 0 ? 12 : -12} className="h-full">
                    <article className="flex h-full flex-col justify-between rounded-3xl border border-[#24242b] bg-[#141418] p-6 transition-colors hover:border-[#ff5a1f]/70 sm:p-7">
                      <div>
                        <Quote className="h-6 w-6 text-[#ff5a1f]/80" />
                        <p className="mt-4 text-sm leading-relaxed text-neutral-200 sm:text-base">
                          &ldquo;{item.content}&rdquo;
                        </p>
                      </div>

                      <div className="mt-6 flex items-center gap-3.5 border-t border-[#24242b] pt-5">
                        {item.profile_image ? (
                          <img
                            src={item.profile_image}
                            alt={item.client_name}
                            className="h-11 w-11 rounded-full border border-[#26262C] object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ff5a1f] font-display text-xl text-white">
                            {item.client_name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {item.client_name}
                          </p>
                          <p className="text-xs text-neutral-400">
                            {item.client_designation}
                            {item.company_name ? ` · ${item.company_name}` : ''}
                          </p>
                        </div>
                      </div>
                    </article>
                  </ParallaxCard>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
