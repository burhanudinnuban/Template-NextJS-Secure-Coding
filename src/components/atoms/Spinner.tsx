import { cn } from '@/lib/utils';

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  /** `ring` = rotating arc on a faint track · `dots` = three pulsing dots (BeUI loaders). */
  variant?: 'ring' | 'dots';
  /** Accessible label read by screen readers. */
  label?: string;
  /** Applied to the wrapper; the colour follows `currentColor` (`text-primary`...). */
  className?: string;
}

const RING_SIZES = { sm: 'size-4', md: 'size-6', lg: 'size-10' };
const DOT_SIZES = { sm: 'size-1', md: 'size-1.5', lg: 'size-2.5' };
const DOT_GAPS = { sm: 'gap-0.5', md: 'gap-1', lg: 'gap-1.5' };
// Staggered with classes, not inline styles (strict CSP).
const DOT_DELAYS = [
  'motion-safe:[animation-delay:-0.3s]',
  'motion-safe:[animation-delay:-0.15s]',
  '',
];

export function Spinner({
  size = 'md',
  variant = 'ring',
  label = 'Loading',
  className,
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn('inline-flex shrink-0 items-center justify-center', className)}
    >
      {variant === 'ring' ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={cn('animate-spin [animation-duration:0.7s]', RING_SIZES[size])}
        >
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="3" opacity="0.2" />
          <path
            d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <span aria-hidden="true" className={cn('inline-flex items-center', DOT_GAPS[size])}>
          {DOT_DELAYS.map((delay) => (
            <span
              key={delay || 'last'}
              className={cn(
                'rounded-full bg-current motion-safe:animate-bounce motion-reduce:opacity-70',
                DOT_SIZES[size],
                delay,
              )}
            />
          ))}
        </span>
      )}
    </span>
  );
}
