import { Cpu, Globe, Layers, LucideIcon, ShoppingBag } from 'lucide-react';

export interface CuratedService {
  id: string;
  title: string;
  description: string;
  deliverables: string[];
  ctaLabel: string;
  icon: LucideIcon;
}

export const CURATED_SERVICES: CuratedService[] = [
  {
    id: 'custom-erp-crm',
    title: 'Custom ERP & CRM',
    description:
      'Tailored business management software built around your exact operations, teams, and workflows.',
    deliverables: [
      'Role-based dashboards & portals',
      'Inventory, billing & invoicing',
      'Sales pipeline & client CRM',
      'Real-time reports & analytics',
    ],
    ctaLabel: 'Start Your ERP / CRM',
    icon: Layers,
  },
  {
    id: 'ai-custom-saas',
    title: 'AI & Custom SaaS Solutions',
    description:
      'End-to-end scalable SaaS products and intelligent AI workflows engineered for speed and growth.',
    deliverables: [
      'Multi-tenant SaaS architecture',
      'AI chatbots & smart automation',
      'Subscription & payment billing',
      'Scalable REST APIs & cloud DB',
    ],
    ctaLabel: 'Launch Your AI SaaS',
    icon: Cpu,
  },
  {
    id: 'custom-website',
    title: 'Custom Website',
    description:
      'Fast, responsive, and conversion-focused websites built with modern frontend & backend tech.',
    deliverables: [
      'React, Next.js & TypeScript UI',
      'Custom admin CMS & dashboards',
      'SEO-ready fast performance',
      'Interactive motion & clean UX',
    ],
    ctaLabel: 'Build Your Website',
    icon: Globe,
  },
  {
    id: 'shopify-website-app',
    title: 'Shopify Website & Shopify App',
    description:
      'High-converting Shopify storefronts, bespoke Liquid themes, and embedded Shopify apps.',
    deliverables: [
      'Custom Shopify themes & Liquid',
      'Conversion-focused page sections',
      'Polaris & Remix Shopify apps',
      'Store speed & CRO optimization',
    ],
    ctaLabel: 'Start Shopify Project',
    icon: ShoppingBag,
  },
];
