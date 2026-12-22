'use client';

import { useTranslations } from 'next-intl';
import { buttonClassName, Icon } from '@/components/atoms';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from './auth.slice';

/** Greeting banner at the top of the dashboard. */
export function WelcomeCard() {
  const t = useTranslations('dashboard');
  const user = useAppSelector(selectCurrentUser);

  if (!user) {
    return null;
  }
  return (
    <section className="relative overflow-hidden rounded-2xl bg-brand-900 px-5 py-6 text-white shadow-sm tablet:px-8 tablet:py-8">
      <div
        aria-hidden="true"
        className="absolute -top-20 -right-10 size-64 rounded-full bg-brand-500/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-brand-400/10 blur-3xl"
      />
      <div className="relative flex flex-col gap-5 tablet:flex-row tablet:items-end tablet:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-brand-200">{t('eyebrow')}</p>
          <h1 className="text-2xl font-semibold tracking-tight tablet:text-3xl">
            {t('welcome', { name: user.fullName })}
          </h1>
          <p className="max-w-xl text-sm text-brand-100/80">{t('subtitle')}</p>
        </div>
        <Link
          href={ROUTES.profile}
          className={buttonClassName({
            variant: 'secondary',
            className: 'bg-white/10 text-white ring-white/20 hover:bg-white/20 hover:text-white',
          })}
        >
          <Icon name="user" size={16} />
          {t('manageProfile')}
        </Link>
      </div>
    </section>
  );
}
