'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Alert } from '@/components/molecules';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '../selectors';
import type { Role } from '../types';

/**
 * Shows the content only to the given roles. UX only: the backend rejects the API
 * calls anyway (403) if a user forces their way in.
 */
export function RoleGate({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const t = useTranslations('errors');
  const user = useAppSelector(selectCurrentUser);

  if (!user || !roles.includes(user.role)) {
    return <Alert variant="warning">{t('FORBIDDEN')}</Alert>;
  }
  return children;
}
