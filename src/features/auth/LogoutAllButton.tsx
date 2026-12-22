'use client';

import { useTranslations } from 'next-intl';
import { Icon } from '@/components/atoms';
import { ConfirmButton } from '@/components/organisms';
import { useAppDispatch } from '@/store/hooks';
import { logoutAllRequested } from './auth.slice';

/** Signs the user out on every device (including this one), after a confirmation. */
export function LogoutAllButton() {
  const t = useTranslations('profile.sessions');
  const dispatch = useAppDispatch();
  return (
    <ConfirmButton
      size="sm"
      confirmTitle={t('logoutAllTitle')}
      confirmDescription={t('logoutAllDescription')}
      confirmLabel={t('logoutAll')}
      onConfirm={() => dispatch(logoutAllRequested())}
    >
      <Icon name="logout" size={16} />
      {t('logoutAll')}
    </ConfirmButton>
  );
}
