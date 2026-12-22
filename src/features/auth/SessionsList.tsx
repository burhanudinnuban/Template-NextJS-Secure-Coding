'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Badge, Button, Icon, Skeleton } from '@/components/atoms';
import { Alert, EmptyState } from '@/components/molecules';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectSessionsState, sessionRevokeRequested, sessionsRequested } from './auth.slice';
import type { UserSession } from './auth.types';

/** "Chrome · Windows"-style summary; the full user agent is shown as a tooltip. */
function describeDevice(userAgent: string | null): string {
  if (!userAgent) {
    return '—';
  }
  const browser =
    ['Edg', 'OPR', 'Firefox', 'Chrome', 'Safari'].find((name) => userAgent.includes(`${name}/`)) ??
    null;
  const os = ['Windows', 'Android', 'iPhone', 'iPad', 'Mac OS', 'Linux'].find((name) =>
    userAgent.includes(name),
  );
  const browserName = browser === 'Edg' ? 'Edge' : browser === 'OPR' ? 'Opera' : browser;
  return [browserName, os].filter(Boolean).join(' · ') || userAgent.slice(0, 60);
}

const isMobileDevice = (session: UserSession) =>
  /Android|iPhone|iPad|Mobile/.test(session.userAgent ?? '');

/** Active sign-ins of the current user, with "sign out" per device. */
export function SessionsList() {
  const t = useTranslations('profile.sessions');
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const { items, loading, error, pendingIds } = useAppSelector(selectSessionsState);

  useEffect(() => {
    dispatch(sessionsRequested());
  }, [dispatch]);

  if (error) {
    return <Alert variant="error">{errorMessage(error)}</Alert>;
  }
  if (loading && items.length === 0) {
    return (
      <div className="space-y-3" aria-busy="true">
        {[0, 1].map((index) => (
          <Skeleton key={index} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }
  if (items.length === 0) {
    return <EmptyState icon="monitor" title={t('empty')} />;
  }

  return (
    <ul aria-label={t('caption')} className="divide-y divide-line rounded-lg border border-line">
      {items.map((session) => (
        <li
          key={session.id}
          className="flex flex-col gap-3 p-4 tablet:flex-row tablet:items-center"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-hover text-fg-muted">
              <Icon name={isMobileDevice(session) ? 'smartphone' : 'monitor'} />
            </span>
            <div className="min-w-0">
              <p
                className="flex flex-wrap items-center gap-2 text-sm font-medium text-fg"
                title={session.userAgent ?? undefined}
              >
                {describeDevice(session.userAgent)}
                {session.current && (
                  <Badge tone="success" dot>
                    {t('current')}
                  </Badge>
                )}
              </p>
              <p className="mt-0.5 text-xs text-fg-muted">
                {session.ip ?? '—'} ·{' '}
                {format.dateTime(new Date(session.createdAt), {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
            </div>
          </div>
          {!session.current && (
            <Button
              size="sm"
              variant="secondary"
              className="max-tablet:w-full"
              loading={pendingIds.includes(session.id)}
              onClick={() => dispatch(sessionRevokeRequested(session.id))}
            >
              <Icon name="logout" size={16} />
              {t('revoke')}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
