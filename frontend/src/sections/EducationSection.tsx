import { Award, GraduationCap } from 'lucide-react';
import { ParallaxCard } from '../components/ui/ParallaxCard';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';

export function EducationSection() {
  return (
    <section id="education" className="border-b border-[#24242b] bg-[#0d0d11] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Education & Training"
            title="Academic & Practical Foundations"
          />
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <Reveal delay={0.05}>
            <ParallaxCard parallaxOffset={14} className="h-full">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-[#24242b] bg-[#141418] p-7 transition-colors hover:border-[#ff5a1f]/70 sm:p-8">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff5a1f] text-white">
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-[#26262C] bg-[#0e0e12] px-3.5 py-1 font-mono text-xs text-neutral-300">
                      Completed 2023
                    </span>
                  </div>

                  <h3 className="font-display mt-6 text-3xl leading-tight text-white sm:text-4xl">
                    Diploma in Engineering — Computer Technology
                  </h3>
                  <p className="mt-2 text-base font-medium text-neutral-400">
                    Kushtia Polytechnic Institute
                  </p>
                </div>

                <div className="mt-8 border-t border-[#24242b] pt-5">
                  <p className="mb-3 font-mono text-xs uppercase tracking-wider text-neutral-400">
                    Core Focus
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Problem Solving',
                      'Web Design & Development',
                      'Data Structures',
                      'Networking Basics',
                    ].map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full border border-[#26262C] bg-[#0e0e12] px-3 py-1 font-mono text-xs text-neutral-200"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </ParallaxCard>
          </Reveal>

          <Reveal delay={0.1}>
            <ParallaxCard parallaxOffset={-14} className="h-full">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-[#24242b] bg-[#141418] p-7 transition-colors hover:border-[#ff5a1f]/70 sm:p-8">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#26262C] bg-[#0e0e12] text-[#ff5a1f]">
                      <Award className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-[#26262C] bg-[#0e0e12] px-3.5 py-1 font-mono text-xs text-neutral-300">
                      Sep 2023 – Dec 2023
                    </span>
                  </div>

                  <h3 className="font-display mt-6 text-3xl leading-tight text-white sm:text-4xl">
                    Industrial Training Bootcamp — React.js &amp; Web Development
                  </h3>
                  <p className="mt-2 text-base font-medium text-neutral-400">
                    KODEEO LIMITED
                  </p>
                </div>

                <div className="mt-8 border-t border-[#24242b] pt-5">
                  <p className="mb-3 font-mono text-xs uppercase tracking-wider text-neutral-400">
                    Covered Technologies
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {['React.js', 'HTML', 'CSS', 'JavaScript', 'MongoDB'].map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full border border-[#26262C] bg-[#0e0e12] px-3 py-1 font-mono text-xs text-neutral-200"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </ParallaxCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
