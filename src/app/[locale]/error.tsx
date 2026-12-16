'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Button, Icon } from '@/components/atoms';

/**
 * Error boundary. Never show `error.message` to the user (it may contain internal
 * details); only a generic message and the opaque digest for support.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('errors.boundary');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
        <Icon name="alert-triangle" size={28} />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight text-fg">{t('title')}</h1>
      <p className="max-w-md text-fg-muted">{t('description')}</p>
      {error.digest && (
        <p className="rounded-md bg-surface-hover px-2 py-1 font-mono text-xs text-fg-muted">
          Ref: {error.digest}
        </p>
      )}
      <Button onClick={reset}>{t('retry')}</Button>
    </main>
  );
}
