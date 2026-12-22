'use client';

import { useTranslations } from 'next-intl';
import { Alert } from '@/components/molecules';
import { ROUTES } from '@/config/routes';
import { Link, usePathname } from '@/i18n/navigation';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from './auth.slice';

/**
 * A role of the user requires two-factor authentication that is not set up yet. Until then
 * the backend grants no permission at all, so every page explains where to turn it on.
 */
export function MfaEnrollmentNotice() {
  const t = useTranslations('profile.mfa');
  const user = useAppSelector(selectCurrentUser);
  const pathname = usePathname();

  if (!user?.mfaEnrollmentRequired || pathname === ROUTES.profile) {
    return null;
  }
  return (
    <Alert variant="warning" className="mb-6" title={t('noticeTitle')}>
      {t('enrollmentRequired')}{' '}
      <Link href={ROUTES.profile} className="font-medium underline">
        {t('noticeAction')}
      </Link>
    </Alert>
  );
}
