import { cn } from '../../utils/cn';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'max-w-3xl',
        align === 'center' && 'mx-auto text-center',
        className,
      )}
    >
      <div
        className={cn(
          'mb-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#ff5a1f]',
          align === 'center' && 'justify-center',
        )}
      >
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#ff5a1f]" />
        <span>{eyebrow}</span>
      </div>
      <h2 className="font-display-section text-white">{title}</h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-neutral-400 sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
