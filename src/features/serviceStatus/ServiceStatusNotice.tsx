'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Button, Icon } from '@/components/atoms';
import { Modal } from '@/components/organisms';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  browserConnectivityChanged,
  selectServiceStatus,
  serviceNoticeDismissed,
  serviceRetryRequested,
  serviceSuspected,
} from './slice';

/** Seconds until `target`, refreshed every second while `target` is set. */
function useCountdown(target: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (target === null) {
      return;
    }
    const timer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, [target]);
  return target === null ? 0 : Math.max(0, Math.ceil((target - now) / 1_000));
}

/** Reports the browser's own connectivity (Wi-Fi off, cable unplugged) to the store. */
function useBrowserConnectivity(): void {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const report = () => {
      const online = navigator.onLine;
      dispatch(browserConnectivityChanged({ online }));
      if (!online) {
        dispatch(serviceSuspected());
      }
    };
    if (!navigator.onLine) {
      report();
    }
    window.addEventListener('online', report);
    window.addEventListener('offline', report);
    return () => {
      window.removeEventListener('online', report);
      window.removeEventListener('offline', report);
    };
  }, [dispatch]);
}

/**
 * "Temporarily unavailable" popup, shown automatically when the API cannot be reached
 * (see `saga.ts`). Closing it leaves a small banner until the connection is back; a toast
 * confirms the recovery. Mounted once in the root layout.
 */
export function ServiceStatusNotice() {
  const t = useTranslations('serviceStatus');
  const dispatch = useAppDispatch();
  const { status, retrying, nextRetryAt, dismissed, browserOffline } =
    useAppSelector(selectServiceStatus);
  const seconds = useCountdown(status === 'down' && !retrying ? nextRetryAt : null);
  useBrowserConnectivity();

  if (status !== 'down') {
    return null;
  }

  const retryNow = () => dispatch(serviceRetryRequested());
  const progress = retrying ? t('checking') : t('retryIn', { seconds });

  if (dismissed) {
    return (
      <div
        role="status"
        className="fixed inset-x-3 bottom-3 z-40 flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-2xl ring-1 ring-white/10 tablet:inset-x-auto tablet:left-4 tablet:bottom-4 tablet:max-w-sm dark:bg-slate-800"
      >
        <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-amber-500" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-medium">
            {browserOffline ? t('bannerOffline') : t('banner')}
          </span>
          <span className="block text-xs text-slate-300">{progress}</span>
        </span>
        <button
          type="button"
          onClick={retryNow}
          disabled={retrying}
          className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-amber-300 disabled:opacity-60"
        >
          {t('retryNow')}
        </button>
      </div>
    );
  }

  return (
    <Modal
      open
      size="sm"
      title={browserOffline ? t('offlineTitle') : t('title')}
      onClose={() => dispatch(serviceNoticeDismissed())}
      closeLabel={t('dismiss')}
    >
      <div className="space-y-5">
        <div className="flex items-start gap-4">
          <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20 dark:text-amber-400">
            <Icon name="cloud-off" size={24} />
            <span
              className="absolute -top-0.5 -right-0.5 flex size-3"
              aria-hidden="true"
            >
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex size-3 rounded-full bg-amber-500 ring-2 ring-surface" />
            </span>
          </span>
          <p className="text-sm leading-relaxed text-fg-muted">
            {browserOffline ? t('offlineDescription') : t('description')}
          </p>
        </div>
        <p
          className="flex items-center gap-2 rounded-lg bg-surface-muted px-3 py-2 text-xs text-fg-muted"
          aria-live="polite"
        >
          <Icon name="refresh" size={14} className={retrying ? 'animate-spin' : undefined} />
          {progress}
        </p>
        <div className="flex flex-col-reverse gap-2 tablet:flex-row tablet:justify-end">
          <Button variant="secondary" onClick={() => dispatch(serviceNoticeDismissed())}>
            {t('dismiss')}
          </Button>
          <Button onClick={retryNow} loading={retrying}>
            {t('retryNow')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
