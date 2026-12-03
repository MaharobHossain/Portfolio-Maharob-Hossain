import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThreeSceneCanvas } from '../components/three/ThreeSceneCanvas';
import { Reveal } from '../components/ui/Reveal';

export function CtaBannerSection() {
  return (
    <section className="relative overflow-hidden bg-[#09090B] py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,90,31,0.18),transparent_60%)]" />
      <ThreeSceneCanvas showMesh accentColor="#ff5a1f" className="opacity-85" />

      <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#26262C] bg-[#141418]/80 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.18em] text-[#ff5a1f] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Start Your Project</span>
          </span>

          <h2 className="font-display-hero mt-6 text-white">
            Let&apos;s Bring Your
            <br />
            Vision to Life.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-neutral-300 sm:text-lg">
            Available for full-stack web applications, custom Shopify stores, and engineering
            collaborations. Reach out to discuss your next build.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#ff5a1f] px-8 text-sm font-semibold text-white transition-all hover:bg-[#e14a12]"
            >
              <span>Contact Me</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/services"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-8 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#09090B]"
            >
              <span>View Services</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
