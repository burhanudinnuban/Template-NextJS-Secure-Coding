'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';
import { Icon } from '../atoms/Icon';
import { Input, type InputProps } from '../atoms/Input';
import { Label } from '../atoms/Label';
import { describedBy, FieldMessages } from './FormField';

export interface PasswordFieldProps extends Omit<InputProps, 'type'> {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  /** Extra content on the label row, e.g. a "Forgot password?" link. */
  labelAside?: ReactNode;
}

/**
 * Password input with a show/hide toggle. Works with react-hook-form's `register`.
 * The value never leaves the input: it is not logged, stored or put in the URL.
 */
export function PasswordField({
  id,
  label,
  error,
  hint,
  labelAside,
  required,
  ...inputProps
}: PasswordFieldProps) {
  const t = useTranslations('common');
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
        {labelAside}
      </div>
      <div className="relative">
        <Input
          id={id}
          type={visible ? 'text' : 'password'}
          invalid={Boolean(error)}
          aria-describedby={describedBy({ id, hint, error })}
          aria-required={required || undefined}
          // Stop browsers from offering spell-check suggestions for the visible password.
          spellCheck={false}
          autoCapitalize="off"
          className="pr-10"
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? t('hidePassword') : t('showPassword')}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-lg text-fg-subtle hover:text-fg-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600"
        >
          <Icon name={visible ? 'eye-off' : 'eye'} size={18} />
        </button>
      </div>
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}
