'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/atoms';
import { Alert, FormField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { prefetchCaptcha } from '@/lib/captcha';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createForgotPasswordSchema, type ForgotPasswordFormValues } from './auth.schemas';
import {
  forgotPasswordRequested,
  passwordRecoveryReset,
  selectForgotPasswordState,
} from './auth.slice';

/**
 * The confirmation is the same whether or not the address has an account, so this page
 * cannot be used to find out who is registered.
 */
export function ForgotPasswordForm() {
  const t = useTranslations('auth.forgotPassword');
  const tValidation = useTranslations('validation');
  const dispatch = useAppDispatch();
  const { submitting, error, sent } = useAppSelector(selectForgotPasswordState);
  const errorMessage = useErrorMessage();

  useEffect(() => {
    dispatch(passwordRecoveryReset());
    // Solve the proof-of-work CAPTCHA in the background while the user types.
    prefetchCaptcha();
  }, [dispatch]);

  const schema = useMemo(
    () => createForgotPasswordSchema((key, values) => tValidation(key, values)),
    [tValidation],
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  if (sent) {
    return (
      <Alert variant="success" title={t('sentTitle')}>
        {t('sent')}
      </Alert>
    );
  }
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((values) => dispatch(forgotPasswordRequested(values)))}
    >
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <FormField
        id="email"
        type="email"
        label={t('email')}
        autoComplete="username"
        required
        error={errors.email?.message}
        {...register('email')}
      />
      <Button type="submit" size="lg" fullWidth loading={submitting}>
        {t('submit')}
      </Button>
    </form>
  );
}
