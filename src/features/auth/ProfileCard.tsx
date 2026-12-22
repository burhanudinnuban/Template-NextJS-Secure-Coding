'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { Avatar, Card } from '@/components/atoms';
import { useAppSelector } from '@/store/hooks';
import { RoleBadges } from './RoleBadges';
import { selectCurrentUser } from './auth.slice';

/** Summary of the signed-in user (profile page). */
export function ProfileCard() {
  const t = useTranslations('profile.summary');
  const format = useFormatter();
  const user = useAppSelector(selectCurrentUser);

  if (!user) {
    return null;
  }
  return (
    <Card className="flex flex-col items-center text-center">
      <Avatar name={user.fullName} size="lg" />
      <p className="mt-4 text-base font-semibold text-fg">{user.fullName}</p>
      <p className="text-sm break-all text-fg-muted">{user.email}</p>
      <div className="mt-3 flex justify-center">
        <RoleBadges roles={user.roles} />
      </div>
      <dl className="mt-6 grid w-full grid-cols-2 gap-4 border-t border-line pt-5 text-left">
        <div>
          <dt className="text-xs text-fg-muted">{t('memberSince')}</dt>
          <dd className="mt-0.5 text-sm font-medium text-fg">
            {format.dateTime(new Date(user.createdAt), { dateStyle: 'medium' })}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-fg-muted">{t('lastLogin')}</dt>
          <dd className="mt-0.5 text-sm font-medium text-fg">
            {user.lastLoginAt
              ? format.dateTime(new Date(user.lastLoginAt), { dateStyle: 'medium' })
              : '—'}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
