'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Button, Label } from '@/components/atoms';
import { Alert, CheckboxField, FormActions, FormField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectPermissionSet } from '../auth/auth.slice';
import { PermissionPicker } from './PermissionPicker';
import { createRoleSchema, type RoleFormValues } from './roles.schemas';
import { saveRequested, selectRoleSaveState, selectRolesState } from './roles.slice';
import type { Role } from './roles.types';

export interface RoleFormProps {
  /** `null` = create a new role. */
  role: Role | null;
  onCancel: () => void;
}

export function RoleForm({ role, onCancel }: RoleFormProps) {
  const t = useTranslations('roles.form');
  const tCommon = useTranslations('common');
  const tValidation = useTranslations('validation');
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const { permissionGroups } = useAppSelector(selectRolesState);
  const { submitting, error } = useAppSelector(selectRoleSaveState);
  const grantable = useAppSelector(selectPermissionSet);

  const schema = useMemo(
    () => createRoleSchema((key, values) => tValidation(key, values)),
    [tValidation],
  );
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: role?.code ?? '',
      name: role?.name ?? '',
      description: role?.description ?? '',
      permissions: role?.permissions ?? [],
      mfaRequired: role?.mfaRequired ?? false,
    },
  });

  const permissionsLocked = role?.grantsAllPermissions ?? false;

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((values) => {
        const description = values.description || null;
        dispatch(
          role === null
            ? saveRequested({ id: null, payload: { ...values, description } })
            : saveRequested({
                id: role.id,
                // The superadmin role: permissions and MFA are locked (the backend refuses
                // changes anyway), so only the name and description are sent.
                payload: permissionsLocked
                  ? { name: values.name, description }
                  : {
                      name: values.name,
                      description,
                      permissions: values.permissions,
                      mfaRequired: values.mfaRequired,
                    },
              }),
        );
      })}
    >
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <div className="grid gap-5 tablet:grid-cols-2">
        <FormField
          id="role-code"
          label={t('code')}
          hint={role ? t('codeLocked') : t('codeHint')}
          required
          disabled={role !== null}
          autoComplete="off"
          spellCheck={false}
          error={errors.code?.message}
          {...register('code')}
        />
        <FormField
          id="role-name"
          label={t('name')}
          required
          autoComplete="off"
          error={errors.name?.message}
          {...register('name')}
        />
        <div className="tablet:col-span-2">
          <FormField
            id="role-description"
            label={t('description')}
            autoComplete="off"
            error={errors.description?.message}
            {...register('description')}
          />
        </div>
        <div className="tablet:col-span-2">
          {permissionsLocked ? (
            <CheckboxField
              id="role-mfa-required"
              tile
              label={t('mfaRequired')}
              hint={t('mfaLocked')}
              checked
              readOnly
              disabled
            />
          ) : (
            <CheckboxField
              id="role-mfa-required"
              tile
              label={t('mfaRequired')}
              hint={t('mfaRequiredHint')}
              {...register('mfaRequired')}
            />
          )}
        </div>
      </div>
      <div className="space-y-2">
        <Label>{t('permissions')}</Label>
        {permissionsLocked ? (
          <Alert variant="info">{t('allPermissions')}</Alert>
        ) : (
          <Controller
            control={control}
            name="permissions"
            render={({ field }) => (
              <PermissionPicker
                groups={permissionGroups}
                value={field.value}
                onChange={field.onChange}
                grantable={grantable}
              />
            )}
          />
        )}
      </div>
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
