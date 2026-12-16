import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { Show } from '@/components/atoms';
import { LanguageSwitcher, ThemeSwitcher } from '@/components/molecules';
import { DashboardTemplate } from '@/components/templates';
import { env } from '@/config/env';
import { AuthGuard, MfaEnrollmentNotice, UserMenu } from '@/features/auth';
import { MainNavigation } from '@/features/navigation';

interface DashboardLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

/** Shared layout of every authenticated page. */
export default async function DashboardLayout({ children, params }: DashboardLayoutProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'nav' });
  return (
    <AuthGuard>
      <DashboardTemplate
        appName={env.appName}
        sidebar={<MainNavigation />}
        sidebarFooter={<p className="text-xs text-slate-400">{t('sidebarFooter')}</p>}
        menuLabel={t('openMenu')}
        closeMenuLabel={t('closeMenu')}
        topbarActions={
          <>
            {/* Phones: these two live in the user menu (no room in the top bar). */}
            <Show on={['tablet', 'desktop']} className="flex items-center gap-2">
              <ThemeSwitcher />
              <LanguageSwitcher className="w-52" />
            </Show>
            <UserMenu />
          </>
        }
      >
        <MfaEnrollmentNotice />
        {children}
      </DashboardTemplate>
    </AuthGuard>
  );
}
