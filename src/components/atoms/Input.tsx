import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

/** Shared look of text-like controls (also used by Select). */
export function fieldClassName(invalid: boolean): string {
  return cn(
    'block h-10 w-full rounded-lg border bg-surface px-3 text-sm text-fg shadow-xs transition-colors',
    'placeholder:text-fg-subtle focus:outline-none focus:ring-4',
    'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-fg-muted',
    invalid
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15 dark:border-red-400'
      : 'border-line-strong hover:border-fg-subtle focus:border-brand-500 focus:ring-brand-500/15',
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
