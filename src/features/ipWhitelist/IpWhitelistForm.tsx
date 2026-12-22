'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/atoms';
import { Alert, CheckboxField, FormActions, FormField } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { MAX_NETWORK_LENGTH } from './ip-network';
import {
  DESCRIPTION_MAX_LENGTH,
  type IpWhitelistFormValues,
  ipWhitelistSchema,
  LABEL_MAX_LENGTH,
  toLocalInputValue,
  toPayload,
} from './ipWhitelist.schemas';
import { saveRequested, selectIpWhitelistForm } from './ipWhitelist.slice';
import type { IpWhitelistEntry } from './ipWhitelist.types';

export interface IpWhitelistFormProps {
  /** null = create a new entry. */
  entry: IpWhitelistEntry | null;
  onCancel: () => void;
}

export function IpWhitelistForm({ entry, onCancel }: IpWhitelistFormProps) {
  const t = useTranslations('ipWhitelist.form');
  const tCommon = useTranslations('common');
  const tValidation = useTranslations('validation');
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const { submitting, error } = useAppSelector(selectIpWhitelistForm);

  const schema = useMemo(
    () => ipWhitelistSchema((key, values) => tValidation(key, values)),
    [tValidation],
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IpWhitelistFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      cidr: entry?.cidr ?? '',
      label: entry?.label ?? '',
      description: entry?.description ?? '',
      expiresAt: toLocalInputValue(entry?.expiresAt ?? null),
      isActive: entry?.isActive ?? true,
    },
  });

  // Field messages from the backend (already translated), e.g. an invalid network.
  const fieldMessages = error?.fieldErrors.flatMap((field) => field.messages) ?? [];

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((values) =>
        dispatch(saveRequested({ id: entry?.id, payload: toPayload(values) })),
      )}
    >
      {error && (
        <Alert variant="error">
          {errorMessage(error)}
          {fieldMessages.length > 0 && (
            <ul className="mt-1 list-disc pl-5">
              {fieldMessages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
        </Alert>
      )}
      <div className="grid gap-5 tablet:grid-cols-2">
        <FormField
          id="ip-whitelist-cidr"
          label={t('cidr')}
          hint={t('cidrHint')}
          required
          autoComplete="off"
          spellCheck={false}
          maxLength={MAX_NETWORK_LENGTH}
          className="font-mono"
          error={errors.cidr?.message}
          {...register('cidr')}
        />
        <FormField
          id="ip-whitelist-label"
          label={t('label')}
          hint={t('labelHint')}
          required
          autoComplete="off"
          maxLength={LABEL_MAX_LENGTH}
          error={errors.label?.message}
          {...register('label')}
        />
      </div>
      <FormField
        id="ip-whitelist-description"
        label={t('description')}
        autoComplete="off"
        maxLength={DESCRIPTION_MAX_LENGTH}
        error={errors.description?.message}
        {...register('description')}
      />
      <FormField
        id="ip-whitelist-expires"
        type="datetime-local"
        label={t('expiresAt')}
        hint={t('expiresAtHint')}
        className="tablet:max-w-xs"
        error={errors.expiresAt?.message}
        {...register('expiresAt')}
      />
      <CheckboxField
        id="ip-whitelist-active"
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
