import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThreeSceneCanvas } from '../components/three/ThreeSceneCanvas';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { PublicLayout } from '../layouts/PublicLayout';

interface PolicySectionBlock {
  heading: string;
  body: string[];
}

interface PolicyPageTemplateProps {
  eyebrow: string;
  title: string;
  description: string;
  lastUpdated: string;
  sections: PolicySectionBlock[];
}

export function PolicyPageTemplate({
  eyebrow,
  title,
  description,
  lastUpdated,
  sections,
}: PolicyPageTemplateProps) {
  return (
    <PublicLayout>
      <section className="relative overflow-hidden bg-[#09090B] pb-24 pt-28 sm:pt-36">
        <ThreeSceneCanvas showMesh={false} className="opacity-45" />
        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-neutral-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>

          <Reveal>
            <SectionHeading eyebrow={eyebrow} title={title} description={description} />
            <p className="mt-4 font-mono text-xs text-neutral-500">
              Effective Date: {lastUpdated} · Owner: Maharob Hossain
            </p>
          </Reveal>

          <div className="mt-10 space-y-6">
            {sections.map((section, idx) => (
              <Reveal key={section.heading} delay={idx * 0.04}>
                <article className="rounded-3xl border border-[#24242b] bg-[#141418] p-6 sm:p-8">
                  <h2 className="font-display text-3xl text-white sm:text-4xl">
                    {section.heading}
                  </h2>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
                    {section.body.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#26262C] bg-[#141418] p-6">
            <div>
              <p className="text-sm font-semibold text-white">
                Need written permission or have policy questions?
              </p>
              <p className="mt-1 text-xs text-neutral-400">
                Contact Maharob Hossain directly at devmaharob@gmail.com.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#ff5a1f] px-6 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B]"
            >
              <span>Contact Me</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
