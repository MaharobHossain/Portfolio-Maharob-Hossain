import {
  Blocks,
  Braces,
  Database,
  GitBranch,
  Layers,
  Server,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { ParallaxCard } from '../components/ui/ParallaxCard';
import { Reveal } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';

const SKILL_CATEGORIES = [
  {
    category: 'Frontend',
    icon: Braces,
    items: [
      'HTML',
      'CSS',
      'JavaScript',
      'TypeScript',
      'React.js',
      'Next.js',
      'Tailwind CSS',
      'Bootstrap',
    ],
  },
  {
    category: 'Backend',
    icon: Server,
    items: ['Node.js', 'Express.js', 'NestJS', 'Django'],
  },
  {
    category: 'Database',
    icon: Database,
    items: ['PostgreSQL', 'MongoDB'],
  },
  {
    category: 'ORM',
    icon: Layers,
    items: ['Drizzle ORM', 'TypeORM'],
  },
  {
    category: 'Shopify',
    icon: ShoppingBag,
    items: [
      'Shopify Liquid',
      'Shopify Theme Development',
      'Custom Shopify Sections',
      'Shopify App Development',
      'Polaris',
      'Remix',
    ],
  },
  {
    category: 'Tools',
    icon: Wrench,
    items: ['Git', 'GitHub', 'Postman', 'Vercel', 'Docker'],
  },
];

export function SkillsSection() {
  return (
    <section id="skills" className="border-b border-[#24242b] bg-[#0d0d11] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Skills & Technologies"
              title="Technical Stack"
              description="Technologies and tools I use across frontend interfaces, backend APIs, relational and document databases, and Shopify storefronts."
            />
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#26262C] bg-[#141418] px-4 py-2 font-mono text-xs text-neutral-300 lg:self-auto">
              <GitBranch className="h-3.5 w-3.5 text-[#ff5a1f]" />
              <span>6 Core Capability Areas</span>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SKILL_CATEGORIES.map((group, index) => {
            const Icon = group.icon;
            const offset = index % 2 === 0 ? 12 : -12;
            return (
              <Reveal key={group.category} delay={index * 0.05}>
                <ParallaxCard parallaxOffset={offset} className="h-full">
                  <div className="group flex h-full flex-col justify-between rounded-3xl border border-[#24242b] bg-[#141418] p-6 transition-colors duration-200 hover:border-[#ff5a1f]/70">
                    <div>
                      <div className="mb-4 h-0.5 w-12 rounded-full bg-[#ff5a1f]" />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#26262C] bg-[#0e0e12] text-[#ff5a1f]">
                            <Icon className="h-4 w-4" />
                          </span>
                          <h3 className="font-display text-3xl leading-none text-white">
                            {group.category}
                          </h3>
                        </div>
                        <span className="font-mono text-xs text-neutral-500">
                          {String(group.items.length).padStart(2, '0')}
                        </span>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-2">
                        {group.items.map((tech) => (
                          <span
                            key={tech}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#26262C] bg-[#0e0e12] px-3 py-1.5 text-xs font-medium text-neutral-200 transition-colors group-hover:border-neutral-700"
                          >
                            <Blocks className="h-3 w-3 text-[#ff5a1f]" />
                            <span>{tech}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </ParallaxCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
