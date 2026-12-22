import type { Ref, SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Icon, type IconName } from '../Icon/Icon';
import { fieldClassName } from '../Input/Input';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  invalid?: boolean;
  /** Icon shown on the left (e.g. a globe for the language switcher). */
  startIcon?: IconName;
  /** Smaller height for toolbars and headers. */
  compact?: boolean;
  /** Applied to the wrapper (use it for width: `className="w-48"`). */
  className?: string;
  ref?: Ref<HTMLSelectElement>;
}

/** Native <select> (accessible and keyboard friendly) with the shared field look. */
export function Select({
  options,
  invalid = false,
  startIcon,
  compact = false,
  className,
  ref,
  ...props
}: SelectProps) {
  return (
    <div className={cn('relative', className)}>
      {startIcon && (
        <Icon
          name={startIcon}
          size={16}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fg-subtle"
        />
      )}
      <select
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          fieldClassName(invalid),
          'cursor-pointer appearance-none pr-9',
          startIcon && 'pl-9',
          compact && 'h-9',
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon
        name="chevron-down"
        size={16}
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-fg-subtle"
      />
    </div>
  );
}
