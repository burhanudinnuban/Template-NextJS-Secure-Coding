import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from './Spinner';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** Square button for a single icon. Give it an `aria-label`. */
  iconOnly?: boolean;
  /** Shows a spinner and disables the button (prevents double submit). */
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand-600 text-white shadow-xs hover:bg-brand-700 focus-visible:outline-brand-600',
  secondary:
    'bg-surface text-fg-soft shadow-xs ring-1 ring-inset ring-line-strong hover:bg-surface-muted hover:text-fg focus-visible:outline-brand-600',
  danger: 'bg-red-600 text-white shadow-xs hover:bg-red-700 focus-visible:outline-red-600',
  ghost: 'text-fg-soft hover:bg-surface-hover hover:text-fg focus-visible:outline-brand-600',
};

const SIZES: Record<Size, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-base',
};

const ICON_SIZES: Record<Size, string> = {
  sm: 'size-8',
  md: 'size-10',
  lg: 'size-11',
};

/** Button look for links (e.g. `<Link className={buttonClassName()}>`). */
export function buttonClassName({
  variant = 'primary',
  size = 'md',
  iconOnly = false,
  className,
}: { variant?: Variant; size?: Size; iconOnly?: boolean; className?: string } = {}): string {
  return cn(
    'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2',
    VARIANTS[variant],
    iconOnly ? ICON_SIZES[size] : SIZES[size],
    className,
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  iconOnly = false,
  loading = false,
  fullWidth = false,
  type = 'button',
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      // Default "button" so a button inside a form never submits it by accident.
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClassName({
        variant,
        size,
        iconOnly,
        className: cn(
          'disabled:cursor-not-allowed disabled:opacity-60',
          fullWidth && 'w-full',
          className,
        ),
      })}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {/* An icon-only button shows the spinner instead of its icon. */}
      {!(loading && iconOnly) && children}
    </button>
  );
}
