'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo } from 'react';
import { Sidebar, type NavigationItem } from '@/components/organisms';
import { ROUTES } from '@/config/routes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toNavigationItems } from './menu-items';
import { navigationRequested, selectNavigation } from './navigation.slice';

/**
 * Sidebar with the menu configured by administrators (Menus page), filtered by the backend
 * for the current user's roles/permissions. Hiding a menu is UX only — every page and API
 * call is still authorized by the backend.
 */
export function MainNavigation() {
  const t = useTranslations('nav');
  const locale = useLocale();
  const dispatch = useAppDispatch();
  const { items, status } = useAppSelector(selectNavigation);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(navigationRequested());
    }
  }, [status, dispatch]);

  const navigation = useMemo<NavigationItem[]>(() => {
    if (status === 'failed' && items.length === 0) {
      // Backend menu unavailable: pages every signed-in user can open.
      return [
        { key: 'dashboard', label: t('dashboard'), href: ROUTES.dashboard, icon: 'dashboard' },
        { key: 'profile', label: t('profile'), href: ROUTES.profile, icon: 'user' },
      ];
    }
    return toNavigationItems(items, locale);
  }, [items, status, locale, t]);

  return (
    <Sidebar
      items={navigation}
      ariaLabel={t('label')}
      externalLabel={t('external')}
      loading={status === 'idle' || (status === 'loading' && items.length === 0)}
    />
  );
}
