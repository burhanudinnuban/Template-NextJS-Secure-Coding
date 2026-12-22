import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  /** `soft` = tinted (default) · `solid` = filled, for counts and high emphasis · `outline` = border only. */
  appearance?: 'soft' | 'solid' | 'outline';
  size?: 'sm' | 'md';
  /** Small coloured dot before the text (for statuses). */
  dot?: boolean;
  /** Makes the dot ripple: a "live" state (online, running). Implies `dot`. Still for "reduce motion". */
  pulse?: boolean;
}

const SOFT: Record<BadgeTone, string> = {
  neutral: 'bg-surface-hover text-fg-soft ring-line',
  info: 'bg-accent-soft text-accent ring-accent-line',
  success:
    'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  warning:
    'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30',
  danger:
    'bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30',
};

const SOLID: Record<BadgeTone, string> = {
  neutral: 'bg-fg-soft text-surface ring-transparent',
  info: 'bg-primary text-primary-foreground ring-transparent',
  success: 'bg-emerald-600 text-white ring-transparent',
  warning: 'bg-amber-500 text-amber-950 ring-transparent',
  danger: 'bg-red-600 text-white ring-transparent',
};

const OUTLINE: Record<BadgeTone, string> = {
  neutral: 'text-fg-soft ring-line-strong',
  info: 'text-accent ring-accent-line',
  success: 'text-emerald-700 ring-emerald-300 dark:text-emerald-300 dark:ring-emerald-500/40',
  warning: 'text-amber-800 ring-amber-300 dark:text-amber-300 dark:ring-amber-500/40',
  danger: 'text-red-700 ring-red-300 dark:text-red-300 dark:ring-red-500/40',
};

const APPEARANCES = { soft: SOFT, solid: SOLID, outline: OUTLINE };

const DOTS: Record<BadgeTone, string> = {
  neutral: 'bg-slate-400',
  info: 'bg-brand-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
};

export function Badge({
  tone = 'neutral',
  appearance = 'soft',
  size = 'sm',
  dot = false,
  pulse = false,
  className,
  children,
  ...props
}: BadgeProps) {
  // On a filled badge the dot follows the text colour so it stays visible.
  const dotColor = appearance === 'solid' ? 'bg-current' : DOTS[tone];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-medium ring-1 ring-inset',
        'transition-colors duration-200 ease-out',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
        APPEARANCES[appearance][tone],
        className,
      )}
      {...props}
    >
      {(dot || pulse) && (
        <span aria-hidden="true" className="relative inline-flex size-1.5">
          {pulse && (
            <span
              className={cn(
                'absolute inset-0 rounded-full opacity-60 motion-safe:animate-ping',
                dotColor,
              )}
            />
          )}
          <span className={cn('relative size-1.5 rounded-full', dotColor)} />
        </span>
      )}
      {children}
    </span>
  );
}
