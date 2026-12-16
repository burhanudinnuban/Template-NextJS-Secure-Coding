import type { ReactNode } from 'react';
import { Label } from '../atoms/Label';
import { Select, type SelectProps } from '../atoms/Select';
import { describedBy, FieldMessages } from './FormField';

export interface SelectFieldProps extends SelectProps {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
}

/** Label + select + hint/error. Works with react-hook-form: `{...register('role')}`. */
export function SelectField({
  id,
  label,
  error,
  hint,
  required,
  ...selectProps
}: SelectFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <Select
        id={id}
        invalid={Boolean(error)}
        aria-describedby={describedBy({ id, hint, error })}
        aria-required={required || undefined}
        {...selectProps}
      />
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}
