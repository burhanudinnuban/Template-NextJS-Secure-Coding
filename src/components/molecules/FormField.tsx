import type { ReactNode } from 'react';
import { Input, type InputProps } from '../atoms/Input';
import { Label } from '../atoms/Label';

export interface FieldMessagesProps {
  id: string;
  hint?: ReactNode;
  error?: string;
}

/** ids for `aria-describedby`, shared by every field type. */
export function describedBy({ id, hint, error }: FieldMessagesProps): string | undefined {
  return (
    [hint && !error ? `${id}-hint` : null, error ? `${id}-error` : null]
      .filter(Boolean)
      .join(' ') || undefined
  );
}

/** Hint (or, when invalid, the error) under a field. */
export function FieldMessages({ id, hint, error }: FieldMessagesProps) {
  if (error) {
    return (
      <p id={`${id}-error`} className="text-xs text-red-600 dark:text-red-400">
        {error}
      </p>
    );
  }
  return hint ? (
    <p id={`${id}-hint`} className="text-xs text-fg-muted">
      {hint}
    </p>
  ) : null;
}

export interface FormFieldProps extends InputProps {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
}

/**
 * Label + input + hint/error, wired for accessibility (aria-describedby).
 * Works directly with react-hook-form: <FormField id="email" {...register('email')} />
 */
export function FormField({ id, label, error, hint, required, ...inputProps }: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <Input
        id={id}
        invalid={Boolean(error)}
        aria-describedby={describedBy({ id, hint, error })}
        aria-required={required || undefined}
        {...inputProps}
      />
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}
