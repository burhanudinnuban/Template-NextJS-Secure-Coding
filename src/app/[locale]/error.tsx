'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Button, Heading, Text } from '@/components/atoms';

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
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
      <Heading level={1}>{t('title')}</Heading>
      <Text tone="muted">{t('description')}</Text>
      {error.digest && (
        <Text tone="muted" size="sm">
          Ref: {error.digest}
        </Text>
      )}
      <Button onClick={reset}>{t('retry')}</Button>
    </main>
  );
}
