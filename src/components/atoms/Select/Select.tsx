import type { Ref, SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  invalid?: boolean;
  ref?: Ref<HTMLSelectElement>;
}

export function Select({ options, invalid = false, className, ref, ...props }: SelectProps) {
  return (
    <select
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'block h-10 w-full rounded-md border bg-white px-3 text-sm text-slate-900',
        'focus:outline-2 focus:outline-offset-1',
        invalid
          ? 'border-red-500 focus:outline-red-500'
          : 'border-slate-300 focus:outline-brand-600',
        className,
      )}
      {...props}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
