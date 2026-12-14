'use client';

import { useTranslations } from 'next-intl';
import { Sidebar } from '@/components/organisms';
import { NAVIGATION_ITEMS } from '@/config/navigation';
import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '../selectors';

/** Sidebar filled with the menu items allowed for the current user's role. */
export function MainNavigation() {
  const t = useTranslations('nav');
  const user = useAppSelector(selectCurrentUser);

  const items = NAVIGATION_ITEMS.filter(
    (item) => !item.roles || (user !== null && item.roles.includes(user.role)),
  ).map((item) => ({ href: item.href, label: t(item.labelKey) }));

  return <Sidebar items={items} ariaLabel={t('label')} />;
}
