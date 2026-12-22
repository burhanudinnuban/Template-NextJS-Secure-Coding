import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

/**
 * Shared look of text-like controls (also used by Select): soft focus halo and, when a
 * value becomes invalid, BeUI's short shake (CSS only: no inline styles, off for
 * "reduce motion"). The shake plays when `invalid` turns on, not on every keystroke.
 */
export function fieldClassName(invalid: boolean): string {
  return cn(
    'block h-10 w-full rounded-lg border bg-surface px-3 text-sm text-fg shadow-xs',
    'transition-[border-color,box-shadow,background-color] duration-200 ease-out',
    'placeholder:text-fg-subtle focus:outline-none focus:ring-4',
    'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-fg-muted disabled:shadow-none',
    invalid
      ? 'border-destructive focus:border-destructive focus:ring-destructive/15 motion-safe:animate-shake dark:border-red-400'
      : 'border-line-strong hover:border-fg-subtle focus:border-ring focus:ring-ring/20',
  );
}

export function Input({ invalid = false, className, ref, ...props }: InputProps) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(fieldClassName(invalid), className)}
      {...props}
    />
  );
}
