import { cn } from '@/lib/utils';

export interface ProgressBarProps {
  /** 0 - 100 */
  value: number;
  label: string;
  className?: string;
}

/**
 * Uses the native <progress> element: accessible and needs no inline `style`
 * (inline styles would be blocked by the strict Content-Security-Policy).
 */
export function ProgressBar({ value, label, className }: ProgressBarProps) {
  return (
    <progress
      aria-label={label}
      max={100}
      value={Math.min(100, Math.max(0, value))}
      className={cn(
        'h-2 w-full overflow-hidden rounded-full [&::-moz-progress-bar]:bg-brand-600',
        '[&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-brand-600',
        '[&::-webkit-progress-value]:transition-all',
        className,
      )}
    />
  );
}
