'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { Badge, Card, Heading, Text } from '@/components/atoms';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '../selectors';

export function WelcomeCard() {
  const t = useTranslations('dashboard');
  const tAuth = useTranslations('auth');
  const format = useFormatter();
  const user = useAppSelector(selectCurrentUser);

  if (!user) {
    return null;
  }
  return (
    <Card className="space-y-4">
      <Heading level={2}>{t('welcome', { name: user.fullName })}</Heading>
      <dl className="grid gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-xs uppercase text-slate-500">{t('email')}</dt>
          <dd className="text-sm text-slate-800">{user.email}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase text-slate-500">{t('role')}</dt>
          <dd>
            <Badge tone="info">{tAuth(`roles.${user.role}`)}</Badge>
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase text-slate-500">{t('lastLogin')}</dt>
          <dd className="text-sm text-slate-800">
            {user.lastLoginAt
              ? format.dateTime(new Date(user.lastLoginAt), {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })
              : t('never')}
          </dd>
        </div>
      </dl>
      <Text tone="muted" size="sm">
        {t('securityTip')}
      </Text>
    </Card>
  );
}
