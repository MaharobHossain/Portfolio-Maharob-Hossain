import {
  Blocks,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Layout,
  Server,
  ShoppingBag,
  Sliders,
  Sparkles,
} from 'lucide-react';

const ICON_MAP = {
  layout: Layout,
  server: Server,
  layers: Layers,
  'shopping-bag': ShoppingBag,
  sliders: Sliders,
  blocks: Blocks,
  code: Code2,
  database: Database,
  globe: Globe,
  cpu: Cpu,
} as const;

export type ServiceIconKey = keyof typeof ICON_MAP;

export const SERVICE_ICON_OPTIONS: Array<{ value: ServiceIconKey; label: string }> = [
  { value: 'layout', label: 'Frontend / Layout' },
  { value: 'server', label: 'Backend / Server' },
  { value: 'layers', label: 'Full-Stack / Layers' },
  { value: 'shopping-bag', label: 'Shopify Storefront' },
  { value: 'sliders', label: 'Shopify Customization' },
  { value: 'blocks', label: 'Shopify App / Blocks' },
  { value: 'code', label: 'Code Engineering' },
  { value: 'database', label: 'Database Design' },
  { value: 'globe', label: 'Web Platform' },
  { value: 'cpu', label: 'Systems Architecture' },
];

export function ServiceVisual({
  iconOrImage,
  title,
  className = 'h-6 w-6',
}: {
  iconOrImage: string;
  title: string;
  className?: string;
}) {
  const trimmed = (iconOrImage || '').trim();
  const isImageUrl =
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/');

  if (isImageUrl) {
    return (
      <img
        src={trimmed}
        alt={title}
        className="h-10 w-10 rounded-lg border border-[#E8E8E8] object-cover"
      />
    );
  }

  const IconComponent =
    ICON_MAP[trimmed as ServiceIconKey] || Sparkles;

  return <IconComponent className={className} />;
}
