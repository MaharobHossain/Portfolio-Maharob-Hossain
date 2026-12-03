import { cn } from '../../utils/cn';

export function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'h-6 w-6 animate-spin rounded-full border-2 border-[#26262C] border-t-[#ff5a1f]',
        className,
      )}
      aria-label="Loading"
    />
  );
}

export function CardSkeleton({ dark = true }: { dark?: boolean }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-3xl border p-6',
        dark ? 'border-[#24242b] bg-[#141418]' : 'border-[#E8E8E8] bg-[#F5F5F5]',
      )}
    >
      <div className={cn('mb-5 h-48 w-full rounded-xl', dark ? 'bg-[#1e1e26]' : 'bg-neutral-200')} />
      <div className={cn('mb-3 h-6 w-2/3 rounded', dark ? 'bg-[#1e1e26]' : 'bg-neutral-200')} />
      <div className={cn('mb-2 h-4 w-full rounded', dark ? 'bg-[#1e1e26]' : 'bg-neutral-200')} />
      <div className={cn('h-4 w-4/5 rounded', dark ? 'bg-[#1e1e26]' : 'bg-neutral-200')} />
    </div>
  );
}
