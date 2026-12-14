'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import type { ApiError } from '@/lib/http/types';

/**
 * Returns a function that turns an `ApiError` into a user-facing message.
 * Backend errors are already translated; client-side errors (network, timeout...) are
 * translated here from the `errors` namespace.
 */
export function useErrorMessage(): (error: ApiError | null | undefined) => string {
  const t = useTranslations('errors');
  return useCallback(
    (error) => {
      if (!error) {
        return '';
      }
      if (error.message) {
        return error.message;
      }
      return t.has(error.code) ? t(error.code) : t('UNKNOWN_ERROR');
    },
    [t],
  );
}
