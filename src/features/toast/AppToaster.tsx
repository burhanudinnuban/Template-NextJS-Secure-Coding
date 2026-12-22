'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { type ToastItem, Toaster } from '@/components/organisms';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectToasts, toastDismissed } from './toast.slice';

/** Connects the toast state to the presentational <Toaster>. Mounted once per layout. */
export function AppToaster() {
  const t = useTranslations();
  const tCommon = useTranslations('common');
  const errorMessage = useErrorMessage();
  const dispatch = useAppDispatch();
  const toasts = useAppSelector(selectToasts);

  const onDismiss = useCallback((id: string) => dispatch(toastDismissed(id)), [dispatch]);

  const items: ToastItem[] = toasts.map((toast) => ({
    id: toast.id,
    tone: toast.tone,
    message: toast.error
      ? errorMessage(toast.error)
      : toast.messageKey && t.has(toast.messageKey)
        ? t(toast.messageKey)
        : '',
    footer: toast.error?.requestId
      ? tCommon('requestId', { id: toast.error.requestId })
      : undefined,
  }));

  return (
    <Toaster
      toasts={items}
      onDismiss={onDismiss}
      dismissLabel={tCommon('close')}
      regionLabel={tCommon('notifications')}
    />
  );
}
