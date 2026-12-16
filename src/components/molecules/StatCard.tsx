import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Icon, type IconName } from '../atoms/Icon';
import { Skeleton } from '../atoms/Skeleton';

export interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: IconName;
  /** Small text under the value. */
  hint?: ReactNode;
  tone?: 'brand' | 'emerald' | 'amber' | 'violet';
  loading?: boolean;
}

const TONES = {
  brand: 'bg-accent-soft text-accent',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
};

/** Key figure tile for overview pages. */
export function StatCard({
  label,
  value,
  icon,
  hint,
  tone = 'brand',
  loading = false,
}: StatCardProps) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-line bg-surface p-5 shadow-xs">
      <span className={cn('grid size-11 shrink-0 place-items-center rounded-lg', TONES[tone])}>
        <Icon name={icon} size={22} />
      </span>
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-medium text-fg-muted">{label}</p>
        {loading ? (
          <Skeleton className="h-7 w-16" />
        ) : (
          <p className="truncate text-2xl font-semibold tracking-tight text-fg">{value}</p>
        )}
        {hint && <p className="truncate text-xs text-fg-muted">{hint}</p>}
      </div>
    </div>
  );
}
