'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button, Label } from '@/components/atoms';
import { Alert, FormActions, FormField, PasswordField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { RoleCheckboxes } from './RoleCheckboxes';
import { type CreateUserFormValues, createUserSchema } from './users.schemas';
import { createRequested, selectAssignableRoles, selectCreateUserState } from './users.slice';

export interface CreateUserFormProps {
  onCancel: () => void;
}

/** Content of the "Add user" dialog. It closes itself once the user has been created. */
export function CreateUserForm({ onCancel }: CreateUserFormProps) {
  const t = useTranslations('users.create');
  const tCommon = useTranslations('common');
  const tValidation = useTranslations('validation');
  const dispatch = useAppDispatch();
  const { submitting, error } = useAppSelector(selectCreateUserState);
  const roles = useAppSelector(selectAssignableRoles);
  const errorMessage = useErrorMessage();

  const schema = useMemo(
    () => createUserSchema((key, values) => tValidation(key, values)),
    [tValidation],
  );
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', fullName: '', password: '', roleIds: [] },
  });

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(({ roleIds, ...values }) =>
        dispatch(createRequested(roleIds.length > 0 ? { ...values, roleIds } : values)),
      )}
    >
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <div className="grid gap-5 tablet:grid-cols-2">
        <FormField
          id="new-user-email"
          type="email"
          label={t('email')}
          autoComplete="off"
          required
          error={errors.email?.message}
          {...register('email')}
        />
        <FormField
          id="new-user-name"
          label={t('fullName')}
          autoComplete="off"
          required
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <div className="tablet:col-span-2">
          <PasswordField
            id="new-user-password"
            label={t('password')}
            autoComplete="new-password"
            hint={t('passwordHint')}
            required
            error={errors.password?.message}
            {...register('password')}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label>{t('roles')}</Label>
        <p className="text-xs text-fg-muted">{t('rolesHint')}</p>
        <Controller
          control={control}
          name="roleIds"
          render={({ field }) => (
            <RoleCheckboxes
              idPrefix="new-user-role"
              roles={roles}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        {errors.roleIds?.message && (
          <p className="text-xs text-red-600 dark:text-red-400">{errors.roleIds.message}</p>
        )}
      </div>
      <FormActions sticky>
        <Button variant="secondary" onClick={onCancel}>
          {tCommon('cancel')}
        </Button>
        <Button type="submit" loading={submitting}>
          {t('submit')}
        </Button>
      </FormActions>
    </form>
  );
}
