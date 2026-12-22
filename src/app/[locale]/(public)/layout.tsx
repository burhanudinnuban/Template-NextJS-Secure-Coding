import { cookies } from 'next/headers';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { buttonClassName } from '@/components/atoms';
import { LanguageSwitcher, ThemeSwitcher } from '@/components/molecules';
import { type NavigationItem, TopNavigation } from '@/components/organisms';
import { PublicTemplate } from '@/components/templates';
import { env } from '@/config/env';
import { ROUTES, SESSION_HINT_COOKIES } from '@/config/routes';
import { toNavigationItems } from '@/features/navigation';
import { getPublicMenu } from '@/features/navigation/navigation.server';
import { Link } from '@/i18n/navigation';

interface PublicLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

/** Static footer links. Edit freely — the header menu itself is managed in the app (Menus page). */
const FOOTER_COLUMNS = [
  {
    key: 'explore',
    links: [
      { key: 'home', href: ROUTES.home },
      { key: 'about', href: ROUTES.about },
      { key: 'contact', href: ROUTES.contact },
    ],
  },
  {
    key: 'account',
    links: [
      { key: 'login', href: ROUTES.login },
      { key: 'forgotPassword', href: ROUTES.forgotPassword },
    ],
  },
] as const;

/**
 * Layout of the public website. The menu is managed by administrators (Menus page) and
 * loaded on the server; if the backend is unreachable the site still renders with a
 * minimal menu.
 */
export default async function PublicLayout({ children, params }: PublicLayoutProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'public' });

  const menu = await getPublicMenu(locale);
  const items: NavigationItem[] = menu
    ? toNavigationItems(menu, locale)
    : [{ key: 'home', label: t('nav.home'), href: ROUTES.home }];

  // The hint cookie only chooses the button label; it grants nothing.
  const cookieStore = await cookies();
  const hasSession = SESSION_HINT_COOKIES.some((name) => cookieStore.has(name));

  return (
    <PublicTemplate
      appName={env.appName}
      description={t('footerDescription', { appName: env.appName })}
      navigation={
        <TopNavigation items={items} ariaLabel={t('nav.label')} externalLabel={t('nav.external')} />
      }
      mobileNavigation={
        <>
          <TopNavigation
            items={items}
            orientation="vertical"
            ariaLabel={t('nav.label')}
            externalLabel={t('nav.external')}
          />
          {/* Tablet shows these in the header already; phones only get them here. */}
          <div className="mt-auto space-y-3 border-t border-line pt-5 tablet:hidden">
            <ThemeSwitcher />
            <LanguageSwitcher className="w-full" />
          </div>
        </>
      }
      preferences={
        <>
          <ThemeSwitcher />
          <LanguageSwitcher className="w-52" />
        </>
      }
      actions={
        <Link
          href={hasSession ? ROUTES.dashboard : ROUTES.login}
          className={buttonClassName({ size: 'sm' })}
        >
          {hasSession ? t('nav.dashboard') : t('nav.login')}
        </Link>
      }
      menuLabel={t('nav.menu')}
      closeMenuLabel={t('nav.closeMenu')}
      footerColumns={FOOTER_COLUMNS.map((column) => (
        <nav key={column.key} aria-label={t(`footerNav.${column.key}`)} className="space-y-3">
          <p className="text-sm font-semibold text-fg">{t(`footerNav.${column.key}`)}</p>
          <ul className="space-y-2">
            {column.links.map((link) => (
              <li key={link.key}>
                <Link
                  href={link.href}
                  className="text-sm text-fg-muted transition-colors hover:text-accent"
                >
                  {t(`footerNav.${link.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
      copyright={t('copyright', { appName: env.appName, year: new Date().getFullYear() })}
    >
      {children}
    </PublicTemplate>
  );
}
