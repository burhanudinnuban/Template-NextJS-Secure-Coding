'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { StatCard } from '@/components/molecules';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from './auth.slice';

/** Key figures of the signed-in account: 1 column on phones, 2 on tablets, 4 on desktops. */
export function AccountStats() {
  const t = useTranslations('dashboard.stats');
  const format = useFormatter();
  const user = useAppSelector(selectCurrentUser);

  if (!user) {
    return null;
  }
  const date = (value: string) => format.dateTime(new Date(value), { dateStyle: 'medium' });

  return (
    <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
      <StatCard
        icon="shield"
        label={t('roles')}
        value={user.roles.length}
        hint={user.roles.map((role) => role.name).join(', ')}
      />
      <StatCard
        icon="key"
        tone="violet"
        label={t('permissions')}
        value={user.permissions.length}
        hint={t('permissionsHint')}
      />
      <StatCard
        icon="clock"
        tone="amber"
        label={t('lastLogin')}
        value={user.lastLoginAt ? date(user.lastLoginAt) : t('never')}
        hint={
          user.lastLoginAt
            ? format.dateTime(new Date(user.lastLoginAt), { timeStyle: 'short' })
            : undefined
        }
      />
      <StatCard
        icon="calendar"
        tone="emerald"
        label={t('memberSince')}
        value={date(user.createdAt)}
        hint={user.isActive ? t('active') : undefined}
      />
    </div>
  );
}
