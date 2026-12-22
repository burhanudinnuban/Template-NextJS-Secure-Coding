'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Badge, Button, Icon, Skeleton, Text } from '@/components/atoms';
import { Alert, FormActions, FormField, PasswordField, QrCode } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showSuccess } from '../toast/toast.slice';
import {
  type ConfirmMfaFormInput,
  type ConfirmMfaFormValues,
  createConfirmMfaSchema,
} from './auth.schemas';
import {
  mfaDisableRequested,
  mfaEnableRequested,
  mfaFlowReset,
  mfaRecoveryCodesRequested,
  mfaSetupRequested,
  mfaStatusRequested,
  selectMfaState,
} from './auth.slice';
import type { ConfirmMfaPayload } from './auth.types';

/** A few left: time to create new ones before the user runs out. */
const LOW_RECOVERY_CODES = 3;

/** `ABCD EFGH ...`: easier to type into an app by hand. */
const groupSecret = (secret: string) => secret.replace(/(.{4})/g, '$1 ').trim();

/**
 * Two-factor authentication on the profile page: enrol with an authenticator app (QR code),
 * show the recovery codes once, create new ones, turn it off (unless a role requires it).
 */
export function TwoFactorCard() {
  const t = useTranslations('profile.mfa');
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const { status, loading, setup, recoveryCodes, submitting, error } =
    useAppSelector(selectMfaState);
  const [action, setAction] = useState<'disable' | 'regenerate' | null>(null);

  useEffect(() => {
    dispatch(mfaStatusRequested());
    // Leaving the page forgets a pending secret and the recovery codes.
    return () => {
      dispatch(mfaFlowReset());
    };
  }, [dispatch]);

  // Close the confirmation form once the action went through.
  const wasSubmitting = useRef(false);
  useEffect(() => {
    if (wasSubmitting.current && !submitting && !error) {
      setAction(null);
    }
    wasSubmitting.current = submitting;
  }, [submitting, error]);

  if (recoveryCodes) {
    return <RecoveryCodesPanel codes={recoveryCodes} onDone={() => dispatch(mfaFlowReset())} />;
  }
  if (setup) {
    return (
      <div className="space-y-5">
        {error && <Alert variant="error">{errorMessage(error)}</Alert>}
        <ol className="grid gap-6 tablet:grid-cols-[auto_1fr]">
          <li className="space-y-3">
            <Text size="sm" className="font-medium text-fg">
              {t('setup.scan')}
            </Text>
            <QrCode value={setup.otpauthUri} label={t('setup.qrLabel')} className="size-48 p-1" />
          </li>
          <li className="space-y-3">
            <Text size="sm" tone="muted">
              {t('setup.manual')}
            </Text>
            <code className="block rounded-lg bg-surface-muted px-3 py-2 font-mono text-sm break-all text-fg">
              {groupSecret(setup.secret)}
            </code>
            <ConfirmMfaForm
              allowRecoveryCode={false}
              submitLabel={t('setup.submit')}
              submitting={submitting}
              onSubmit={(payload) => dispatch(mfaEnableRequested(payload))}
              onCancel={() => dispatch(mfaFlowReset())}
              cancelLabel={t('cancel')}
            />
          </li>
        </ol>
      </div>
    );
  }
  if (!status) {
    return error ? (
      <Alert variant="error">{errorMessage(error)}</Alert>
    ) : (
      <Skeleton className="h-16 w-full rounded-lg" aria-busy={loading} />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={status.enabled ? 'success' : 'neutral'} dot>
          {status.enabled ? t('enabled') : t('disabled')}
        </Badge>
        {status.required && <Badge tone="info">{t('requiredByRole')}</Badge>}
      </div>
      {status.required && !status.enabled && (
        <Alert variant="warning">{t('enrollmentRequired')}</Alert>
      )}
      {status.enabled && (
        <Text
          size="sm"
          tone={status.recoveryCodesRemaining <= LOW_RECOVERY_CODES ? 'danger' : 'muted'}
        >
          {t('recoveryRemaining', { count: status.recoveryCodesRemaining })}
        </Text>
      )}
      {error && !action && <Alert variant="error">{errorMessage(error)}</Alert>}

      {action ? (
        <div className="space-y-3 rounded-lg border border-line p-4">
          <Text size="sm" className="font-medium text-fg">
            {action === 'disable' ? t('disableTitle') : t('regenerateTitle')}
          </Text>
          {error && <Alert variant="error">{errorMessage(error)}</Alert>}
          <ConfirmMfaForm
            allowRecoveryCode
            submitLabel={action === 'disable' ? t('disable') : t('regenerate')}
            danger={action === 'disable'}
            submitting={submitting}
            onSubmit={(payload) =>
              dispatch(
                action === 'disable'
                  ? mfaDisableRequested(payload)
                  : mfaRecoveryCodesRequested(payload),
              )
            }
            onCancel={() => {
              setAction(null);
              dispatch(mfaFlowReset());
            }}
            cancelLabel={t('cancel')}
          />
        </div>
      ) : status.enabled ? (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setAction('regenerate')}>
            <Icon name="key" />
            {t('regenerate')}
          </Button>
          {!status.required && (
            <Button variant="ghost" onClick={() => setAction('disable')}>
              {t('disable')}
            </Button>
          )}
        </div>
      ) : (
        <Button loading={submitting} onClick={() => dispatch(mfaSetupRequested())}>
          <Icon name="shield" />
          {t('enable')}
        </Button>
      )}
    </div>
  );
}

interface ConfirmMfaFormProps {
  allowRecoveryCode: boolean;
  submitLabel: string;
  cancelLabel: string;
  submitting: boolean;
  danger?: boolean;
  onSubmit: (payload: ConfirmMfaPayload) => void;
  onCancel: () => void;
}

/** Code + current password: required for every change to two-factor authentication. */
function ConfirmMfaForm({
  allowRecoveryCode,
  submitLabel,
  cancelLabel,
  submitting,
  danger = false,
  onSubmit,
  onCancel,
}: ConfirmMfaFormProps) {
  const t = useTranslations('profile.mfa');
  const tValidation = useTranslations('validation');
  const schema = useMemo(
    () => createConfirmMfaSchema((key, values) => tValidation(key, values), allowRecoveryCode),
    [tValidation, allowRecoveryCode],
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ConfirmMfaFormInput, unknown, ConfirmMfaFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { code: '', currentPassword: '' },
  });

  return (
    <form noValidate className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-4 tablet:grid-cols-2">
        <FormField
          id="mfa-confirm-code"
          label={allowRecoveryCode ? t('codeOrRecovery') : t('code')}
          inputMode={allowRecoveryCode ? 'text' : 'numeric'}
          autoComplete="one-time-code"
          spellCheck={false}
          maxLength={13}
          required
          error={errors.code?.message}
          {...register('code')}
        />
        <PasswordField
          id="mfa-confirm-password"
          label={t('currentPassword')}
          autoComplete="current-password"
          required
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />
      </div>
      <FormActions>
        <Button type="button" variant="ghost" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button type="submit" variant={danger ? 'danger' : 'primary'} loading={submitting}>
          {submitLabel}
        </Button>
      </FormActions>
    </form>
  );
}

/** Shown once: the backend keeps only keyed hashes of these codes. */
function RecoveryCodesPanel({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const t = useTranslations('profile.mfa.recovery');
  const dispatch = useAppDispatch();
  const text = codes.join('\n');

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    dispatch(showSuccess('profile.mfa.toast.copied'));
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([`${text}\n`], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'recovery-codes.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <Alert variant="warning" title={t('title')}>
        {t('description')}
      </Alert>
      <ul
        aria-label={t('title')}
        className="grid grid-cols-2 gap-2 rounded-lg bg-surface-muted p-4 font-mono text-sm text-fg"
      >
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <FormActions>
        <Button type="button" variant="secondary" onClick={() => void copy()}>
          {t('copy')}
        </Button>
        <Button type="button" variant="secondary" onClick={download}>
          <Icon name="download" />
          {t('download')}
        </Button>
        <Button type="button" onClick={onDone}>
          {t('done')}
        </Button>
      </FormActions>
    </div>
  );
}
