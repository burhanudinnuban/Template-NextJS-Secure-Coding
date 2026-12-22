'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Text } from '@/components/atoms';
import { Alert, FormField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  createMfaLoginSchema,
  type MfaLoginFormInput,
  type MfaLoginFormValues,
} from './auth.schemas';
import { mfaLoginCancelled, mfaLoginRequested, selectLoginState } from './auth.slice';

/** Second sign-in step: a code from the authenticator app, or one of the recovery codes. */
export function MfaLoginForm() {
  const t = useTranslations('auth.mfa');
  const tCommon = useTranslations('common');
  const tValidation = useTranslations('validation');
  const dispatch = useAppDispatch();
  const { submitting, error } = useAppSelector(selectLoginState);
  const errorMessage = useErrorMessage();
  const [useRecoveryCode, setUseRecoveryCode] = useState(false);

  const schema = useMemo(
    () => createMfaLoginSchema((key, values) => tValidation(key, values), useRecoveryCode),
    [tValidation, useRecoveryCode],
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MfaLoginFormInput, unknown, MfaLoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { code: '' },
  });

  const toggleMethod = () => {
    setUseRecoveryCode((value) => !value);
    reset({ code: '' });
  };

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((values) => dispatch(mfaLoginRequested(values)))}
    >
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-fg">{t('title')}</h2>
        <Text tone="muted" size="sm">
          {useRecoveryCode ? t('recoveryDescription') : t('description')}
        </Text>
      </div>
      {error && (
        <Alert
          variant="error"
          footer={error.requestId ? tCommon('requestId', { id: error.requestId }) : undefined}
        >
          {errorMessage(error)}
        </Alert>
      )}
      {useRecoveryCode ? (
        <FormField
          key="recovery"
          id="mfa-code"
          label={t('recoveryCode')}
          placeholder="ABCDE-FGHIJ"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={13}
          required
          autoFocus
          error={errors.code?.message}
          {...register('code')}
        />
      ) : (
        <FormField
          key="totp"
          id="mfa-code"
          label={t('code')}
          placeholder="123456"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          required
          autoFocus
          error={errors.code?.message}
          {...register('code')}
        />
      )}
      <Button type="submit" size="lg" fullWidth loading={submitting}>
        {t('submit')}
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => dispatch(mfaLoginCancelled())}
        >
          {t('back')}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={toggleMethod}>
          {useRecoveryCode ? t('useApp') : t('useRecoveryCode')}
        </Button>
      </div>
    </form>
  );
}
