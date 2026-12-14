'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/atoms';
import { Alert, FormField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useRouter } from '@/i18n/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createLoginSchema, type LoginFormValues } from '../schemas';
import { selectAuthStatus, selectLoginState } from '../selectors';
import { loginRequested } from '../slice';

export interface LoginFormProps {
  /** Already validated by the page (see getSafeRedirectPath). */
  redirectTo: string;
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const t = useTranslations('auth.login');
  const tCommon = useTranslations('common');
  const tValidation = useTranslations('validation');
  const dispatch = useAppDispatch();
  const router = useRouter();
  const status = useAppSelector(selectAuthStatus);
  const { submitting, error } = useAppSelector(selectLoginState);
  const errorMessage = useErrorMessage();

  const schema = useMemo(
    () => createLoginSchema((key, values) => tValidation(key, values)),
    [tValidation],
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace(redirectTo);
    }
  }, [status, redirectTo, router]);

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((values) => dispatch(loginRequested(values)))}
    >
      {error && (
        <Alert
          variant="error"
          footer={error.requestId ? tCommon('requestId', { id: error.requestId }) : undefined}
        >
          {errorMessage(error)}
        </Alert>
      )}
      <FormField
        id="email"
        type="email"
        label={t('email')}
        autoComplete="username"
        required
        error={errors.email?.message}
        {...register('email')}
      />
      <FormField
        id="password"
        type="password"
        label={t('password')}
        autoComplete="current-password"
        required
        error={errors.password?.message}
        {...register('password')}
      />
      <Button type="submit" fullWidth loading={submitting}>
        {t('submit')}
      </Button>
    </form>
  );
}
