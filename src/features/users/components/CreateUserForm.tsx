'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Card, Heading, Label, Select } from '@/components/atoms';
import { Alert, FormField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { type CreateUserFormValues, createUserSchema } from '../schemas';
import { selectCreateUserState } from '../selectors';
import { createRequested } from '../slice';

export function CreateUserForm() {
  const t = useTranslations('users.create');
  const tValidation = useTranslations('validation');
  const tRoles = useTranslations('auth.roles');
  const dispatch = useAppDispatch();
  const { submitting, error, lastCreatedId } = useAppSelector(selectCreateUserState);
  const errorMessage = useErrorMessage();

  const schema = useMemo(
    () => createUserSchema((key, values) => tValidation(key, values)),
    [tValidation],
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', fullName: '', password: '', role: 'user' },
  });

  // Clear the form (including the password) once the user has been created.
  useEffect(() => {
    if (lastCreatedId) {
      reset();
    }
  }, [lastCreatedId, reset]);

  return (
    <Card className="space-y-4">
      <Heading level={2}>{t('title')}</Heading>
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      {lastCreatedId && <Alert variant="success">{t('success')}</Alert>}
      <form
        noValidate
        className="grid gap-4 md:grid-cols-2"
        onSubmit={handleSubmit((values) => dispatch(createRequested(values)))}
      >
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
        <FormField
          id="new-user-password"
          type="password"
          label={t('password')}
          autoComplete="new-password"
          hint={t('passwordHint')}
          required
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="space-y-1.5">
          <Label htmlFor="new-user-role" required>
            {t('role')}
          </Label>
          <Select
            id="new-user-role"
            options={[
              { value: 'user', label: tRoles('user') },
              { value: 'admin', label: tRoles('admin') },
            ]}
            {...register('role')}
          />
        </div>
        <div className="md:col-span-2">
          <Button type="submit" loading={submitting}>
            {t('submit')}
          </Button>
        </div>
      </form>
    </Card>
  );
}
