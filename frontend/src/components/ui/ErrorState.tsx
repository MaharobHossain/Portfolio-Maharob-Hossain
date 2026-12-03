import { AlertCircle, RotateCcw } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Button } from './Button';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  dark?: boolean;
}

export function ErrorState({ message, onRetry, dark = false }: ErrorStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border p-8 text-center',
        dark
          ? 'border-[#26262C] bg-[#141418] text-white'
          : 'border-[#E8E8E8] bg-[#F5F5F5] text-[#111111]',
      )}
    >
      <AlertCircle className="mb-3 h-7 w-7 text-red-500" />
      <p className={cn('max-w-md text-sm', dark ? 'text-neutral-300' : 'text-[#666666]')}>
        {message}
      </p>
      {onRetry && (
        <Button
          type="button"
          variant={dark ? 'secondary' : 'primary'}
          size="sm"
          onClick={onRetry}
          className="mt-4"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Retry
        </Button>
      )}
    </div>
  );
}
