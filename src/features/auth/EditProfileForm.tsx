'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/atoms';
import { Alert, FormActions, FormField, SelectField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { usePathname, useRouter } from '@/i18n/navigation';
import { type AppLocale, routing } from '@/i18n/routing';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createProfileSchema, type ProfileFormValues } from './auth.schemas';
import {
  profileLanguageApplied,
  profileUpdateRequested,
  selectCurrentUser,
  selectProfileState,
} from './auth.slice';

const isAppLocale = (value: string): value is AppLocale =>
  (routing.locales as readonly string[]).includes(value);

/** Name and preferred language. Roles and status can only be changed by an administrator. */
export function EditProfileForm() {
  const t = useTranslations('profile.edit');
  const tLanguage = useTranslations('language');
  const tValidation = useTranslations('validation');
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const user = useAppSelector(selectCurrentUser);
  const { submitting, error, switchLanguageTo } = useAppSelector(selectProfileState);
  const errorMessage = useErrorMessage();

  const schema = useMemo(
    () => createProfileSchema((key, values) => tValidation(key, values), routing.locales),
    [tValidation],
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      preferredLanguage:
        user && isAppLocale(user.preferredLanguage)
          ? user.preferredLanguage
          : routing.defaultLocale,
    },
  });

  // After saving another preferred language, switch the UI to it (once).
  useEffect(() => {
    if (!switchLanguageTo) {
      return;
    }
    dispatch(profileLanguageApplied());
    if (switchLanguageTo !== locale && isAppLocale(switchLanguageTo)) {
      router.replace(pathname, { locale: switchLanguageTo });
    }
  }, [switchLanguageTo, locale, pathname, router, dispatch]);

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((values) => dispatch(profileUpdateRequested(values)))}
    >
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <div className="grid gap-5 tablet:grid-cols-2">
        <FormField
          id="profile-name"
          label={t('fullName')}
          autoComplete="name"
          required
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <FormField
          id="profile-email"
          label={t('email')}
          value={user?.email ?? ''}
          hint={t('emailHint')}
          readOnly
          disabled
        />
        <SelectField
          id="profile-language"
          label={t('language')}
          startIcon="globe"
          options={routing.locales.map((value) => ({ value, label: tLanguage(value) }))}
          {...register('preferredLanguage')}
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
