'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { Card, CardHeader, Icon, Skeleton } from '@/components/atoms';
import { EmptyState, NavLink } from '@/components/molecules';
import { ROUTES } from '@/config/routes';
import { useAppSelector } from '@/store/hooks';
import { flattenLinks, toNavigationItems } from './menu-items';
import { selectNavigation } from './navigation.slice';

/** Shortcuts to every page the user can open (same source as the sidebar). */
export function QuickLinks() {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const { items, status } = useAppSelector(selectNavigation);

  const links = useMemo(
    () =>
      flattenLinks(toNavigationItems(items, locale)).filter(
        (item) => item.href !== ROUTES.dashboard,
      ),
    [items, locale],
  );

  return (
    <Card className="space-y-5">
      <CardHeader title={t('quickLinks')} description={t('quickLinksHint')} />
      {status === 'loading' && links.length === 0 ? (
        <div className="grid gap-3 tablet:grid-cols-2">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-16 rounded-lg" />
          ))}
        </div>
      ) : links.length === 0 ? (
        <EmptyState icon="link" title={t('noQuickLinks')} />
      ) : (
        <ul className="grid gap-3 tablet:grid-cols-2">
          {links.map((item) => (
            <li key={item.key}>
              <NavLink
                href={item.href ?? ROUTES.dashboard}
                external={item.external}
                className="group flex items-center gap-3 rounded-lg border border-line p-3 transition-colors hover:border-accent-line hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-brand-600"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
                  <Icon name={item.icon ?? (item.external ? 'external' : 'link')} />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">
                  {item.label}
                </span>
                <Icon
                  name={item.external ? 'external' : 'arrow-right'}
                  size={16}
                  className="text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                />
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
