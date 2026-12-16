import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Heading, Text } from './Typography';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** `none` for content that brings its own padding (tables, lists). */
  padding?: 'none' | 'md';
}

/** White surface used for every content block. */
export function Card({ padding = 'md', className, ...props }: CardProps) {
  return (
    <section
      className={cn(
        'rounded-xl border border-line bg-surface shadow-xs',
        padding === 'md' && 'p-5 tablet:p-6',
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
