'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/atoms';
import { Alert, FormField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { type ChangePasswordFormValues, createChangePasswordSchema } from '../schemas';
import { selectChangePasswordState } from '../selectors';
import { passwordChangeRequested } from '../slice';

/** After a successful change the backend revokes every session -> back to the login page. */
export function ChangePasswordForm() {
  const t = useTranslations('auth.changePassword');
  const tValidation = useTranslations('validation');
  const dispatch = useAppDispatch();
  const { submitting, error } = useAppSelector(selectChangePasswordState);
  const errorMessage = useErrorMessage();

  const schema = useMemo(
    () => createChangePasswordSchema((key, values) => tValidation(key, values)),
    [tValidation],
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  return (
    <form
      noValidate
      className="max-w-md space-y-4"
      onSubmit={handleSubmit(({ currentPassword, newPassword }) =>
        dispatch(passwordChangeRequested({ currentPassword, newPassword })),
      )}
    >
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <FormField
        id="currentPassword"
        type="password"
        label={t('currentPassword')}
        autoComplete="current-password"
        required
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <FormField
        id="newPassword"
        type="password"
        label={t('newPassword')}
        autoComplete="new-password"
        hint={t('hint')}
        required
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <FormField
        id="confirmPassword"
        type="password"
        label={t('confirmPassword')}
        autoComplete="new-password"
        required
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <Button type="submit" loading={submitting}>
        {t('submit')}
      </Button>
    </form>
  );
}
