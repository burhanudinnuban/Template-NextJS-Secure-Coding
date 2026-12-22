import { cn } from '@/lib/utils';

/**
 * Placeholder shown while content loads, with a soft shimmer sweeping across (BeUI).
 * Size it with classes: `<Skeleton className="h-4 w-32" />`. Static for "reduce motion".
 * The sweep is a translucent highlight over the background colour, so any `bg-*` works;
 * on a dark panel tone it down with `[--shimmer:rgb(255_255_255/0.08)]`.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'block rounded-md bg-line/70',
        'motion-safe:bg-[linear-gradient(90deg,transparent_25%,var(--shimmer)_50%,transparent_75%)]',
        'motion-safe:bg-[length:200%_100%] motion-safe:animate-shimmer',
        className,
      )}
    />
  );
}
