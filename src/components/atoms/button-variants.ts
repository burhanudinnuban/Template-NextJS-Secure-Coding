import { cn } from '@/lib/utils';

/*
 * Button look, kept out of Button.tsx (a client component) so server components can style
 * a <Link> as a button: `<Link className={buttonClassName({ variant: 'secondary' })}>`.
 */

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'soft' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonShape = 'rounded' | 'pill';

export interface ButtonStyleOptions {
  /** primary = main action · secondary = raised card · outline = border only · soft = tinted · ghost = text only · danger = destructive */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** `pill` = fully rounded (BeUI default look). */
  shape?: ButtonShape;
  /** Square button for a single icon. Give it an `aria-label`. */
  iconOnly?: boolean;
  fullWidth?: boolean;
  /**
   * `css` (default): scale-on-press via the `press` utility, for links and plain elements.
   * `none`: the caller animates the press itself (<Button> uses a motion spring; a CSS
   * transform transition would fight it).
   */
  pressEffect?: 'css' | 'none';
  className?: string;
}

const VARIANTS: Record<ButtonVariant, string> = {
  // Inset highlight + coloured shadow: the "lit from above" look of modern product UIs.
  primary:
    'bg-primary text-primary-foreground shadow-sm shadow-primary/25 inset-shadow-2xs inset-shadow-white/20 hover:bg-primary-hover',
  secondary:
    'bg-surface text-fg shadow-xs ring-1 ring-inset ring-line-strong hover:bg-surface-muted hover:ring-fg-subtle/60',
  outline: 'text-fg ring-1 ring-inset ring-line-strong hover:bg-surface-hover',
  soft: 'bg-accent-soft text-accent hover:bg-accent-soft/70 hover:ring-1 hover:ring-inset hover:ring-accent-line',
  ghost: 'text-fg-soft hover:bg-surface-hover hover:text-fg',
  danger:
    'bg-destructive text-white shadow-sm shadow-destructive/25 inset-shadow-2xs inset-shadow-white/20 hover:bg-destructive-hover focus-visible:outline-destructive',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 px-3 text-sm',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-11 gap-2 px-5 text-base',
};

const ICON_SIZES: Record<ButtonSize, string> = {
  sm: 'size-8',
  md: 'size-10',
  lg: 'size-11',
};

/** Class names of a button; `className` wins over the defaults (tailwind-merge). */
export function buttonClassName({
  variant = 'primary',
  size = 'md',
  shape = 'rounded',
  iconOnly = false,
  fullWidth = false,
  pressEffect = 'css',
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    'inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-medium',
    pressEffect === 'css'
      ? 'press'
      : 'transition-[color,background-color,box-shadow] duration-150 ease-out',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    'disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none',
    shape === 'pill' ? 'rounded-full' : 'rounded-lg',
    VARIANTS[variant],
    iconOnly ? ICON_SIZES[size] : SIZES[size],
    fullWidth && 'w-full',
    className,
  );
}
