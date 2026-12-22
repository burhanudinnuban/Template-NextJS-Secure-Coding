'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Badge, Card, CardHeader, Icon, Skeleton, Text } from '@/components/atoms';
import { Alert } from '@/components/molecules';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { currentRequested, selectCurrentIpAccess } from './ipWhitelist.slice';
import type { IpAccessSource } from './ipWhitelist.types';

const SOURCE_TONE: Record<IpAccessSource, 'info' | 'success' | 'warning'> = {
  master: 'info',
  database: 'success',
  disabled: 'warning',
};

/**
 * The administrator's own IP, how it is allowed, and the read-only master list from the
 * server environment — so nobody removes the entry they are connected through by mistake.
 */
export function CurrentAccessCard() {
  const t = useTranslations('ipWhitelist.current');
  const dispatch = useAppDispatch();
  const current = useAppSelector(selectCurrentIpAccess);

  useEffect(() => {
    dispatch(currentRequested());
  }, [dispatch]);

  return (
    <Card className="space-y-4">
      <CardHeader title={t('title')} description={t('description')} />
      {current === null ? (
        <Skeleton className="h-16 w-full" />
      ) : (
        <>
          {!current.enabled && <Alert variant="warning">{t('disabledHint')}</Alert>}
          <dl className="grid gap-4 tablet:grid-cols-2">
            <div className="space-y-1">
              <dt className="text-xs font-medium tracking-wide text-fg-muted uppercase">
                {t('yourIp')}
              </dt>
              <dd className="flex items-center gap-2 font-mono text-sm text-fg">
                <Icon name="globe" size={16} className="text-fg-muted" />
                {current.ip ?? t('unknown')}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-xs font-medium tracking-wide text-fg-muted uppercase">
                {t('allowedBy')}
              </dt>
              <dd>
                {current.source ? (
                  <Badge tone={SOURCE_TONE[current.source]} dot>
                    {t(`source.${current.source}`)}
                  </Badge>
                ) : (
                  <Badge tone="danger" dot>
                    {t('source.none')}
                  </Badge>
                )}
              </dd>
            </div>
          </dl>
          <div className="space-y-2 border-t border-line pt-4">
            <p className="flex items-center gap-1.5 text-sm font-medium text-fg">
              <Icon name="lock" size={14} className="text-fg-muted" />
              {t('masterTitle')}
            </p>
            <ul className="flex flex-wrap gap-2" aria-label={t('masterTitle')}>
              {current.master.map((entry) => (
                <li key={entry}>
                  <Badge className="font-mono">{entry}</Badge>
                </li>
              ))}
            </ul>
            <Text tone="muted" size="sm">
              {t('masterHint')}
            </Text>
          </div>
        </>
      )}
    </Card>
  );
}
