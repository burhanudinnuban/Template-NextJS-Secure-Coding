'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useForm } from 'react-hook-form';
import { Button, buttonClassName, Spinner } from '@/components/atoms';
import { Alert, PasswordField } from '@/components/molecules';
import { ROUTES } from '@/config/routes';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { Link } from '@/i18n/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createResetPasswordSchema, type ResetPasswordFormValues } from './auth.schemas';
import {
  passwordRecoveryReset,
  resetPasswordRequested,
  selectResetPasswordState,
} from './auth.slice';

/** 32 random bytes, base64url — same format the backend issues. */
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

/**
 * The link in the e-mail carries the token in the URL FRAGMENT (`#token=...`): browsers never
 * send fragments to a server, so the token does not end up in access logs, proxies or the
 * Referer header.
 */
function readTokenFromFragment(): string | null {
  const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
  return token && TOKEN_PATTERN.test(token) ? token : null;
}

/** `useSyncExternalStore` subscription that never fires (the value cannot change). */
const subscribeNever = () => () => undefined;

/** The fragment only exists in the browser: render the form on the client only. */
export function ResetPasswordForm() {
  const isBrowser = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return isBrowser ? (
    <ResetPasswordFormContent />
  ) : (
    <div className="flex justify-center py-6 text-accent">
      <Spinner />
    </div>
  );
}

function ResetPasswordFormContent() {
  const t = useTranslations('auth.resetPassword');
  const tPassword = useTranslations('auth.changePassword');
  const tValidation = useTranslations('validation');
  const dispatch = useAppDispatch();
  const { submitting, error, done } = useAppSelector(selectResetPasswordState);
  const errorMessage = useErrorMessage();
  const [token] = useState(readTokenFromFragment);

  useEffect(() => {
    dispatch(passwordRecoveryReset());
    // Remove the token from the address bar and the browser history.
    if (window.location.hash) {
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}${window.location.search}`,
      );
    }
  }, [dispatch]);

  const schema = useMemo(
    () => createResetPasswordSchema((key, values) => tValidation(key, values)),
    [tValidation],
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  if (done) {
    return (
      <div className="space-y-5">
        <Alert variant="success">{t('success')}</Alert>
        <Link href={ROUTES.login} className={buttonClassName({ size: 'lg', className: 'w-full' })}>
          {t('toLogin')}
        </Link>
      </div>
    );
  }
  if (!token || error?.code === 'AUTH_RESET_TOKEN_INVALID') {
    return (
      <div className="space-y-5">
        <Alert variant="error">{error ? errorMessage(error) : t('invalidLink')}</Alert>
        <Link
          href={ROUTES.forgotPassword}
          className={buttonClassName({ variant: 'secondary', size: 'lg', className: 'w-full' })}
        >
          {t('requestNew')}
        </Link>
      </div>
    );
  }
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(({ newPassword }) =>
        dispatch(resetPasswordRequested({ token, newPassword })),
      )}
    >
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <PasswordField
        id="newPassword"
        label={tPassword('newPassword')}
        autoComplete="new-password"
        hint={tPassword('hint')}
        required
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <PasswordField
        id="confirmPassword"
        label={tPassword('confirmPassword')}
        autoComplete="new-password"
        required
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <Button type="submit" size="lg" fullWidth loading={submitting}>
        {t('submit')}
      </Button>
    </form>
  );
}
