'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button, Label } from '@/components/atoms';
import { Alert, CheckboxField, FormActions, FormField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { RoleCheckboxes } from './RoleCheckboxes';
import { editUserSchema, type EditUserFormValues } from './users.schemas';
import { editRequested, selectAssignableRoles, selectEditUserState } from './users.slice';
import type { RoleSummary, User } from './users.types';

export interface EditUserFormProps {
  user: User;
  onCancel: () => void;
}

export function EditUserForm({ user, onCancel }: EditUserFormProps) {
  const t = useTranslations('users.edit');
  const tCommon = useTranslations('common');
  const tValidation = useTranslations('validation');
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const assignable = useAppSelector(selectAssignableRoles);
  const { submitting, error } = useAppSelector(selectEditUserState);

  // Show the user's current roles too, even if the editor could not assign them.
  const roles = useMemo<RoleSummary[]>(() => {
    const known = new Set(assignable.map((role) => role.id));
    return [...assignable, ...user.roles.filter((role) => !known.has(role.id))];
  }, [assignable, user.roles]);

  const schema = useMemo(
    () => editUserSchema((key, values) => tValidation(key, values)),
    [tValidation],
  );
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EditUserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user.fullName,
      roleIds: user.roles.map((role) => role.id),
      isActive: user.isActive,
    },
  });

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((values) => dispatch(editRequested({ id: user.id, changes: values })))}
    >
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <div className="grid gap-5 tablet:grid-cols-2">
        <FormField id="edit-user-email" label={t('email')} value={user.email} readOnly disabled />
        <FormField
          id="edit-user-name"
          label={t('fullName')}
          required
          autoComplete="off"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
      </div>
      <div className="space-y-2">
        <Label required>{t('roles')}</Label>
        <Controller
          control={control}
          name="roleIds"
          render={({ field }) => (
            <RoleCheckboxes
              idPrefix="edit-user-role"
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
      <CheckboxField
        id="edit-user-active"
        tile
        label={t('isActive')}
        hint={t('isActiveHint')}
        {...register('isActive')}
      />
      <FormActions sticky>
        <Button variant="secondary" onClick={onCancel}>
          {tCommon('cancel')}
        </Button>
        <Button type="submit" loading={submitting}>
          {tCommon('save')}
        </Button>
      </FormActions>
    </form>
  );
}
