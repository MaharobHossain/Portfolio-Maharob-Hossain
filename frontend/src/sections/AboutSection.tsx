import { ArrowUpRight, Briefcase, Code2, Layers, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ParallaxCard } from '../components/ui/ParallaxCard';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';

const ABOUT_PILLARS = [
  {
    num: '01',
    icon: Code2,
    title: 'Frontend Engineering',
    subtitle: 'React.js · Next.js · TypeScript',
    description:
      'Crafting responsive, accessible interfaces with modern component architecture, Tailwind CSS, and smooth motion.',
  },
  {
    num: '02',
    icon: Layers,
    title: 'Backend & Databases',
    subtitle: 'Django · NestJS · PostgreSQL',
    description:
      'Designing structured REST APIs, JWT authentication, and reliable relational or document data models.',
  },
  {
    num: '03',
    icon: ShoppingBag,
    title: 'Shopify Craftsmanship',
    subtitle: 'Liquid · Custom Sections · Remix',
    description:
      'Building bespoke Shopify themes, modular storefront sections, and Polaris-powered embedded apps.',
  },
  {
    num: '04',
    icon: Briefcase,
    title: 'Experience & Foundations',
    subtitle: 'Softvence Agency · Kushtia Polytechnic',
    description:
      'Frontend Developer at Softvence Agency, former Web Designer Trainer at Simec Institute, and Computer Technology Diploma graduate.',
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="dark-grid-bg border-b border-[#24242b] bg-[#09090B] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeading
                eyebrow="Behind the Code"
                title="Shaping Web Experiences That Perform."
              />
              <p className="mt-6 text-base leading-relaxed text-neutral-300 sm:text-lg">
                I&apos;m a Web Developer passionate about building modern digital experiences. I
                work across frontend development, backend development, and Shopify customization,
                focusing on clean code, usability, and practical solutions.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#24242b] bg-[#141418] px-3.5 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Mohakhali, Dhaka, Bangladesh
                </span>
                <span className="rounded-full border border-[#24242b] bg-[#141418] px-3.5 py-1.5 font-mono text-[#ff5a1f]">
                  Full-Stack &amp; Shopify
                </span>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#ff5a1f] px-6 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                >
                  <span>Full Bio, Skills &amp; Experience</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#ff5a1f] px-6 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                >
                  <span>Contact Me</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              {ABOUT_PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <Reveal key={pillar.num} delay={idx * 0.06}>
                    <ParallaxCard parallaxOffset={idx % 2 === 0 ? 12 : -12} className="h-full">
                      <div className="group flex h-full flex-col justify-between rounded-3xl border border-[#24242b] bg-[#141418] p-6 transition-colors duration-200 hover:border-[#ff5a1f]/70">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#26262C] bg-[#0e0e12] text-[#ff5a1f]">
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="font-mono text-xs text-neutral-500">
                              #{pillar.num}
                            </span>
                          </div>

                          <h3 className="font-display mt-5 text-3xl leading-none text-white">
                            {pillar.title}
                          </h3>
                          <p className="mt-1.5 font-mono text-[11px] text-[#ff5a1f]">
                            {pillar.subtitle}
                          </p>
                          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                            {pillar.description}
                          </p>
                        </div>
                      </div>
                    </ParallaxCard>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
