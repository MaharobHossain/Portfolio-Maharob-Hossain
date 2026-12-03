import { Briefcase } from 'lucide-react';
import { ParallaxCard } from '../components/ui/ParallaxCard';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';

const EXPERIENCES = [
  {
    company: 'Softvence Agency',
    position: 'Frontend Developer',
    period: '26 April 2025 – Present',
    status: 'Present',
    description:
      'Working on modern web development projects, contributing to frontend implementation and expanding into backend development through real-world project work.',
  },
  {
    company: 'Simec Institute of Technology',
    position: 'Web Designer Trainer',
    period: 'March 2024 – Approximately 7 months',
    status: 'Completed',
    description:
      'Worked as a Web Designer Trainer, supporting learners in understanding web design and development fundamentals.',
  },
];

export function ExperienceSection() {
  return (
    <section id="experience" className="border-b border-[#24242b] bg-[#09090B] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionHeading
                eyebrow="Experience"
                title="Career Timeline"
                description="Practical industry experience spanning modern agency product engineering and web design instruction."
              />
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <div className="relative space-y-6 before:absolute before:bottom-6 before:left-5 before:top-6 before:w-px before:bg-[#24242b] sm:before:left-6">
              {EXPERIENCES.map((item, idx) => (
                <Reveal key={item.company} delay={idx * 0.08}>
                  <div className="relative pl-14 sm:pl-16">
                    <span
                      className={`absolute left-2 top-6 flex h-7 w-7 items-center justify-center rounded-full border sm:left-2.5 ${
                        item.status === 'Present'
                          ? 'border-[#ff5a1f] bg-[#ff5a1f] text-white'
                          : 'border-[#26262C] bg-[#141418] text-white'
                      }`}
                    >
                      <Briefcase className="h-3.5 w-3.5" />
                    </span>

                    <ParallaxCard parallaxOffset={idx % 2 === 0 ? 10 : -10}>
                      <div className="rounded-3xl border border-[#24242b] bg-[#141418] p-6 transition-colors hover:border-[#ff5a1f]/70 sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs uppercase tracking-[0.14em] text-neutral-400">
                            {item.period}
                          </span>
                          {item.status === 'Present' && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-medium text-emerald-300">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                              Current Role
                            </span>
                          )}
                        </div>

                        <h3 className="font-display mt-3 text-3xl leading-none text-white sm:text-4xl">
                          {item.position}
                        </h3>
                        <p className="mt-1 text-sm font-semibold text-[#ff5a1f]">
                          {item.company}
                        </p>
                        <p className="mt-4 text-sm leading-relaxed text-neutral-300 sm:text-base">
                          {item.description}
                        </p>
                      </div>
                    </ParallaxCard>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
