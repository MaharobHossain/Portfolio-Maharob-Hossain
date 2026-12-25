import { ArrowUpRight, Code2, Layers, Lightbulb, RefreshCw, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import profileMaharob from '../assets/profile-maharob.jpg';
import { ThreeSceneCanvas } from '../components/three/ThreeSceneCanvas';
import { ParallaxCard } from '../components/ui/ParallaxCard';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PublicLayout } from '../layouts/PublicLayout';
import { CtaBannerSection } from '../sections/CtaBannerSection';
import { EducationSection } from '../sections/EducationSection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { SkillsSection } from '../sections/SkillsSection';

const FOCUS_PILLARS = [
  {
    icon: Code2,
    title: 'Frontend Development',
    description:
      'Crafting responsive, accessible user interfaces with React, Next.js, TypeScript, and modern CSS.',
  },
  {
    icon: Layers,
    title: 'Backend Development',
    description:
      'Building clean REST APIs, database schemas, and authentication flows with Django, NestJS, and PostgreSQL.',
  },
  {
    icon: ShoppingBag,
    title: 'Shopify Development',
    description:
      'Creating custom Shopify themes, modular Liquid sections, and Remix/Polaris apps for merchants.',
  },
  {
    icon: Lightbulb,
    title: 'Problem-Solving',
    description:
      'Turning product requirements into practical, maintainable software with clear engineering structure.',
  },
  {
    icon: RefreshCw,
    title: 'Continuous Learning',
    description:
      'Expanding technical depth across full-stack architecture through production agency work.',
  },
];

export function AboutPage() {
  useDocumentTitle('About — Maharob Hossain');

  return (
    <PublicLayout>
      <section className="relative overflow-hidden border-b border-[#24242b] bg-[#09090B] pb-20 pt-28 sm:pb-24 sm:pt-36">
        <ThreeSceneCanvas showMesh className="opacity-65" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Reveal>
                <SectionHeading
                  eyebrow="About Maharob Hossain"
                  title="Full-Stack Engineering & Shopify Craftsmanship."
                />
                <p className="mt-6 text-base leading-relaxed text-neutral-300 sm:text-lg">
                  I&apos;m a Web Developer passionate about building modern digital experiences. I
                  work across frontend development, backend development, and Shopify customization,
                  focusing on clean code, usability, and practical solutions.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/projects"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-[#ff5a1f] px-6 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
                  >
                    <span>Explore Projects</span>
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

            <div className="lg:col-span-5">
              <ParallaxCard parallaxOffset={16}>
                <div className="overflow-hidden rounded-3xl border border-[#26262C] bg-[#141418] p-3">
                  <div className="aspect-[4/4.3] overflow-hidden rounded-2xl bg-[#1a1a21]">
                    <img
                      src={profileMaharob}
                      alt="Maharob Hossain"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </ParallaxCard>
            </div>
          </div>

          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {FOCUS_PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <Reveal key={pillar.title} delay={index * 0.04}>
                  <div className="h-full rounded-2xl border border-[#24242b] bg-[#141418]/90 p-5 backdrop-blur-sm">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#26262C] bg-[#0e0e12] text-[#ff5a1f]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="mt-4 text-sm font-semibold text-white">{pillar.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-neutral-400">
                      {pillar.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <SkillsSection />
      <ExperienceSection />
      <EducationSection />
      <CtaBannerSection />
    </PublicLayout>
  );
}
