import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HeroVideoSequence } from '../components/HeroVideoSequence';
import { ThreeSceneCanvas } from '../components/three/ThreeSceneCanvas';

const HERO_PILLARS = [
  { num: '#01', title: 'Full-Stack Web Apps', subtitle: 'React, Next.js & Django' },
  { num: '#02', title: 'Shopify Engineering', subtitle: 'Liquid, Sections & Remix Apps' },
  { num: '#03', title: 'Backend & APIs', subtitle: 'NestJS, PostgreSQL & JWT' },
  { num: '#04', title: 'Responsive 3D UI', subtitle: 'Motion & Cross-Device Craft' },
];

const TECH_MARQUEE = [
  'React.js',
  'Next.js',
  'TypeScript',
  'Tailwind CSS',
  'Django REST',
  'NestJS',
  'PostgreSQL',
  'MongoDB',
  'Shopify Liquid',
  'Polaris & Remix',
  'Three.js',
  'Docker',
];

export function HeroSection() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });

  const textParallaxY = useTransform(scrollYProgress, [0, 1], [0, -36]);
  const rightParallaxY = useTransform(scrollYProgress, [0, 1], [0, 28]);

  return (
    <>
      <section
        id="home"
        ref={stageRef}
        className="relative min-h-[165vh] bg-[#09090B] sm:min-h-[185vh]"
      >
        <div className="sticky top-0 flex h-screen w-full items-end overflow-hidden">
          {/* Crystal-clear 1080p video frames scrubber */}
          <div className="absolute inset-0">
            <HeroVideoSequence scrollProgress={scrollYProgress} />
            {/* Minimal edge gradients only so Maharob's portrait frames remain crisp & clearly visible */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/90 via-transparent to-[#09090B]/35" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/65 via-transparent to-[#09090B]/45" />
          </div>

          <ThreeSceneCanvas showMesh={false} className="opacity-65" />

          <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-between px-4 pb-6 pt-24 sm:px-6 sm:pb-10 sm:pt-28 lg:px-8">
            <div className="my-auto grid items-end gap-8 lg:grid-cols-12">
              <motion.div style={{ y: textParallaxY }} className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#09090B]/60 px-3.5 py-1.5 text-xs font-medium text-neutral-200 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-[#ff5a1f]" />
                  <span>Hey, I&apos;m</span>
                </div>

                <h1 className="font-display-hero mt-4 text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
                  Maharob
                  <br />
                  Hossain
                </h1>

                <p className="mt-3 text-base font-semibold tracking-tight text-[#ff5a1f] sm:text-xl">
                  Full-Stack Developer &amp; Shopify Expert
                </p>
              </motion.div>

              <motion.div
                style={{ y: rightParallaxY }}
                className="lg:col-span-5 lg:justify-self-end lg:text-right"
              >
                <div className="rounded-2xl border border-white/10 bg-[#09090B]/55 p-5 backdrop-blur-md sm:p-6 lg:max-w-md">
                  <p className="text-sm leading-relaxed text-neutral-200 sm:text-base">
                    I build modern, responsive web applications and custom Shopify experiences,
                    combining creative frontend development with reliable backend solutions.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3 lg:justify-end">
                    <Link
                      to="/contact"
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#ff5a1f] px-6 text-sm font-semibold text-white transition-all hover:bg-[#e14a12]"
                    >
                      <span>Contact Me</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/projects"
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#09090B]"
                    >
                      <span>Explore Projects</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Bottom #01 - #04 capability strip */}
            <div className="grid grid-cols-2 gap-3 border-t border-white/15 pt-4 sm:gap-5 lg:grid-cols-4">
              {HERO_PILLARS.map((pillar) => (
                <div key={pillar.num} className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold text-[#ff5a1f]">
                    {pillar.num}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-white sm:text-sm">
                    {pillar.title}
                  </p>
                  <p className="hidden truncate text-xs text-neutral-400 sm:block">
                    {pillar.subtitle}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tech ecosystem marquee strip */}
      <div className="overflow-hidden border-y border-[#24242b] bg-[#0e0e12] py-4">
        <div className="animate-marquee flex items-center gap-8">
          {[...TECH_MARQUEE, ...TECH_MARQUEE].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="flex items-center gap-3 whitespace-nowrap font-mono text-xs uppercase tracking-[0.16em] text-neutral-400"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff5a1f]" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
