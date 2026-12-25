import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { Github, Linkedin } from 'lucide-react';
import { cn } from '../../utils/cn';

export const SOCIAL_LINKS = [
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/maharob-hossain-89018a2ab?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    handle: 'maharob-hossain',
  },
  {
    name: 'GitHub',
    href: 'https://github.com/MaharobHossain',
    handle: '@MaharobHossain',
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/share/1FZiix7mv9/',
    handle: 'Maharob Hossain',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/maharob_8880?gwpx=MXFjOGV0eW83dTZxYg==',
    handle: '@maharob_8880',
  },
] as const;

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function SocialIcon({ name, className = 'h-4 w-4' }: { name: string; className?: string }) {
  switch (name) {
    case 'LinkedIn':
      return <Linkedin className={className} />;
    case 'GitHub':
      return <Github className={className} />;
    case 'Facebook':
      return <FacebookIcon className={className} />;
    case 'Instagram':
      return <InstagramIcon className={className} />;
    default:
      return null;
  }
}

function SocialLinkItem({
  item,
  showLabels,
  compact,
  accent,
}: {
  item: (typeof SOCIAL_LINKS)[number];
  showLabels: boolean;
  compact: boolean;
  accent: 'default' | 'orange';
}) {
  const controls = useAnimationControls();
  const shouldReduceMotion = useReducedMotion();

  const triggerBounce = () => {
    if (shouldReduceMotion) return;
    void controls.start({
      y: [0, -7, 0],
      scale: [1, 1.08, 1],
      transition: {
        duration: 0.44,
        times: [0, 0.45, 1],
        ease: 'easeInOut',
      },
    });
  };

  return (
    <motion.a
      href={item.href}
      target="_blank"
      rel="noreferrer"
      aria-label={item.name}
      title={item.name}
      animate={controls}
      onMouseEnter={triggerBounce}
      onClick={triggerBounce}
      className={cn(
        'inline-flex items-center justify-center rounded-full border bg-[#141418] transition-colors hover:border-[#ff5a1f] hover:bg-[#ff5a1f] hover:text-white',
        accent === 'orange'
          ? 'border-[#ff5a1f]/50 text-[#ff5a1f]'
          : 'border-[#26262C] text-neutral-300',
        showLabels ? 'h-10 gap-2 px-4 text-xs font-medium' : compact ? 'h-9 w-9' : 'h-10 w-10',
      )}
    >
      <SocialIcon name={item.name} className="h-4 w-4" />
      {showLabels && <span>{item.name}</span>}
    </motion.a>
  );
}

export function SocialLinksRow({
  showLabels = false,
  compact = false,
  accent = 'default',
  className,
}: {
  showLabels?: boolean;
  compact?: boolean;
  accent?: 'default' | 'orange';
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-center', compact ? 'gap-2' : 'gap-3', className)}>
      {SOCIAL_LINKS.map((item) => (
        <SocialLinkItem
          key={item.name}
          item={item}
          showLabels={showLabels}
          compact={compact}
          accent={accent}
        />
      ))}
    </div>
  );
}
