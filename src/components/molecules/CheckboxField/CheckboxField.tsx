import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Checkbox, type CheckboxProps } from '@/components/atoms';

export interface CheckboxFieldProps extends CheckboxProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  /** Bordered tile look, for option lists (roles, permissions). */
  tile?: boolean;
}

/** Checkbox + clickable label (+ optional hint). Works with react-hook-form's `register`. */
export function CheckboxField({
  id,
  label,
  hint,
  tile = false,
  className,
  disabled,
  ...props
}: CheckboxFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div
      className={cn(
        'flex items-start gap-2.5',
        tile &&
          'rounded-lg border border-line p-3 transition-colors has-checked:border-accent-line has-checked:bg-accent-soft/60',
        tile && !disabled && 'hover:border-line-strong',
        className,
      )}
    >
      <Checkbox
        id={id}
        aria-describedby={hintId}
        disabled={disabled}
        className="mt-0.5"
        {...props}
      />
      <div className="min-w-0 text-sm leading-tight">
        <label
          htmlFor={id}
          className={cn(
            'font-medium text-fg',
            disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          )}
        >
          {label}
        </label>
        {hint && (
          <p id={hintId} className="mt-0.5 text-xs text-fg-muted">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
