import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from '@/lib/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export function Input({ invalid = false, className, ref, ...props }: InputProps) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'block h-10 w-full rounded-md border bg-white px-3 text-sm text-slate-900 shadow-xs',
        'placeholder:text-slate-400 focus:outline-2 focus:outline-offset-1 disabled:bg-slate-100',
        invalid
          ? 'border-red-500 focus:outline-red-500'
          : 'border-slate-300 focus:outline-brand-600',
        className,
      )}
      {...props}
    />
  );
}
