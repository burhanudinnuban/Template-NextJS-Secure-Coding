'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Alert } from '@/components/molecules';
import { useAppSelector } from '@/store/hooks';
import { hasAllPermissions, hasAnyPermission } from './auth.permissions';
import { selectPermissionSet } from './auth.slice';

export interface PermissionGateProps {
  /** The user needs ALL of these permissions. */
  allOf?: string[];
  /** ...or at least ONE of these. */
  anyOf?: string[];
  /** Rendered when access is missing. Default: a "no access" message. Use `null` to hide. */
  fallback?: ReactNode;
  children: ReactNode;
}

/**
 * Shows the content only to users with the required permission(s).
 * UX only: the backend refuses the API calls anyway (403) if a user forces their way in.
 *
 *   <PermissionGate allOf={[PERMISSIONS.users.read]}>...</PermissionGate>
 *   <PermissionGate anyOf={[PERMISSIONS.users.update]} fallback={null}><EditButton /></PermissionGate>
 */
export function PermissionGate({ allOf = [], anyOf, fallback, children }: PermissionGateProps) {
  const t = useTranslations('errors');
  const held = useAppSelector(selectPermissionSet);

  const allowed = hasAllPermissions(held, allOf) && (!anyOf || hasAnyPermission(held, anyOf));
  if (!allowed) {
    return fallback === undefined ? <Alert variant="warning">{t('FORBIDDEN')}</Alert> : fallback;
  }
  return children;
}
