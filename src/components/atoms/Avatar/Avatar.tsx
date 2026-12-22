import { cn } from '@/lib/utils';

export interface AvatarProps {
  /** Full name; the initials are shown. Decorative: show the name as text next to it. */
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZES = { sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-16 text-xl' };

const TONES = [
  'bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-200',
  'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200',
  'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200',
  'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200',
  'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200',
  'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200',
];

/** "Budi Santoso" -> "BS", "admin" -> "A". */
export function initials(name: string): string {
  const parts = name.trim().split(' ').filter(Boolean);
  const letters =
    parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : (parts[0]?.[0] ?? '?');
  return letters.toUpperCase();
}

/** Same name -> same colour, so people are easy to recognise in lists. */
function toneFor(name: string): string {
  let sum = 0;
  for (const char of name) {
    sum += char.charCodeAt(0);
  }
  return TONES[sum % TONES.length];
}

/** Initials avatar — no external images (privacy, strict CSP). */
export function Avatar({ name, size = 'md', className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold',
        SIZES[size],
        toneFor(name),
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
