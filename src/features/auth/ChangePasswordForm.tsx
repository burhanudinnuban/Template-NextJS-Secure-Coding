'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/atoms';
import { Alert, FormActions, PasswordField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { type ChangePasswordFormValues, createChangePasswordSchema } from './auth.schemas';
import { passwordChangeRequested, selectChangePasswordState } from './auth.slice';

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
      className="space-y-5"
      onSubmit={handleSubmit(({ currentPassword, newPassword }) =>
        dispatch(passwordChangeRequested({ currentPassword, newPassword })),
      )}
    >
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <PasswordField
        id="currentPassword"
        label={t('currentPassword')}
        autoComplete="current-password"
        required
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <div className="grid gap-5 tablet:grid-cols-2">
        <PasswordField
          id="newPassword"
          label={t('newPassword')}
          autoComplete="new-password"
          hint={t('hint')}
          required
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <PasswordField
          id="confirmPassword"
          label={t('confirmPassword')}
          autoComplete="new-password"
          required
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
      </div>
      <FormActions>
        <Button type="submit" loading={submitting}>
          {t('submit')}
        </Button>
      </FormActions>
    </form>
  );
}
