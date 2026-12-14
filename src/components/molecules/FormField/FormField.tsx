import { Input, type InputProps } from '../../atoms/Input';
import { Label } from '../../atoms/Label';

export interface FormFieldProps extends InputProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

/**
 * Label + input + hint/error, wired for accessibility (aria-describedby).
 * Works directly with react-hook-form: <FormField id="email" {...register('email')} />
 */
export function FormField({ id, label, error, hint, required, ...inputProps }: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      <Input
        id={id}
        invalid={Boolean(error)}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        {...inputProps}
      />
      {hint && !error && (
        <p id={hintId} className="text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
