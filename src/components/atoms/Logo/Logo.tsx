import { cn } from '@/lib/utils';
import { Icon } from '../Icon/Icon';

export interface LogoProps {
  name: string;
  /** `light` on theme surfaces, `dark` on the brand-coloured sidebar / panels. */
  tone?: 'light' | 'dark';
  /** e.g. `max-tablet:sr-only` to show only the mark on phones (the name stays readable). */
  nameClassName?: string;
  className?: string;
}

/** Application mark + name. Replace the icon with the corporate logo (inline SVG) if needed. */
export function Logo({ name, tone = 'light', nameClassName, className }: LogoProps) {
  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <span
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-lg shadow-sm',
          tone === 'light'
            ? 'bg-brand-600 text-white'
            : 'bg-white/10 text-white ring-1 ring-white/20',
        )}
      >
        <Icon name="shield" size={20} />
      </span>
      <span
        className={cn(
          'truncate text-base font-semibold tracking-tight',
          tone === 'light' ? 'text-fg' : 'text-white',
          nameClassName,
        )}
      >
        {name}
      </span>
    </span>
  );
}
