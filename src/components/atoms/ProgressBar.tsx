import { cn } from '@/lib/utils';

export interface ProgressBarProps {
  /** 0 - 100 */
  value: number;
  label: string;
  tone?: 'primary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md';
  className?: string;
}

const TONES = {
  primary: '[&::-moz-progress-bar]:bg-primary [&::-webkit-progress-value]:bg-primary',
  success: '[&::-moz-progress-bar]:bg-emerald-500 [&::-webkit-progress-value]:bg-emerald-500',
  warning: '[&::-moz-progress-bar]:bg-amber-500 [&::-webkit-progress-value]:bg-amber-500',
  danger: '[&::-moz-progress-bar]:bg-red-500 [&::-webkit-progress-value]:bg-red-500',
};

/**
 * Uses the native <progress> element: accessible and needs no inline `style`
 * (inline styles would be blocked by the strict Content-Security-Policy).
 * The fill glides to each new value with the shared ease-out curve.
 */
export function ProgressBar({
  value,
  label,
  tone = 'primary',
  size = 'sm',
  className,
}: ProgressBarProps) {
  return (
    <progress
      aria-label={label}
      max={100}
      value={Math.min(100, Math.max(0, value))}
      className={cn(
        'block w-full appearance-none overflow-hidden rounded-full bg-line',
        size === 'sm' ? 'h-1.5' : 'h-2.5',
        '[&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:rounded-full',
        '[&::-moz-progress-bar]:rounded-full',
        '[&::-webkit-progress-value]:transition-[width] [&::-webkit-progress-value]:duration-500',
        '[&::-webkit-progress-value]:ease-out',
        TONES[tone],
        className,
      )}
    />
  );
}
