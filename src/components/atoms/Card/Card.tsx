import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Heading, Text } from '../Typography/Typography';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** `none` for content that brings its own padding (tables, lists). */
  padding?: 'none' | 'sm' | 'md';
  /** `outlined` = white with a border (default) · `muted` = tinted, no border · `elevated` = floating shadow. */
  variant?: 'outlined' | 'muted' | 'elevated';
  /**
   * Hover lift + press feedback, for a card that is one target as a whole (BeUI). Visual
   * only: put the link/button that owns the card inside and stretch it with
   * `CARD_TARGET_CLASS` so the whole card is clickable and keyboard reachable.
   */
  interactive?: boolean;
  /** Marks a selectable card as chosen. Visual only; the control inside carries the state. */
  selected?: boolean;
}

/** Spread onto the one link/button that owns an `interactive` card to make the whole card its hit area. */
export const CARD_TARGET_CLASS =
  'after:absolute after:inset-0 after:rounded-[inherit] focus-visible:outline-none';

const VARIANTS = {
  outlined: 'border-line bg-surface shadow-xs',
  muted: 'border-transparent bg-surface-muted',
  elevated: 'border-line/60 bg-surface shadow-lg shadow-slate-900/5 dark:shadow-black/30',
};

const PADDINGS = { none: '', sm: 'p-4', md: 'p-5 tablet:p-6' };

/** Surface used for every content block. */
export function Card({
  padding = 'md',
  variant = 'outlined',
  interactive = false,
  selected = false,
  className,
  ...props
}: CardProps) {
  return (
    <section
      data-selected={selected || undefined}
      className={cn(
        'rounded-xl border transition-[border-color,box-shadow,background-color,translate,scale] duration-200 ease-out',
        VARIANTS[variant],
        PADDINGS[padding],
        interactive && [
          'relative cursor-pointer hover:border-line-strong hover:shadow-md',
          'motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.985]',
          'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
        ],
        selected && 'border-primary ring-1 ring-primary hover:border-primary',
        className,
      )}
      {...props}
    />
  );
}

export interface CardHeaderProps {
  title: string;
  description?: ReactNode;
  /** Right side: buttons, filters... */
  actions?: ReactNode;
  className?: string;
}

/** Title row of a card: `<Card><CardHeader title="..." actions={<Button />} />...</Card>`. */
export function CardHeader({ title, description, actions, className }: CardHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3', className)}>
      <div className="min-w-0 space-y-1">
        <Heading level={2}>{title}</Heading>
        {description && (
          <Text tone="muted" size="sm">
            {description}
          </Text>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
