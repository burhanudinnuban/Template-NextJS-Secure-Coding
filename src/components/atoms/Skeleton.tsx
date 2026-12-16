import { cn } from '@/lib/utils';

/** Grey placeholder shown while content loads. Size it with classes: `<Skeleton className="h-4 w-32" />`. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('block animate-pulse rounded-md bg-line/70', className)}
    />
  );
}
