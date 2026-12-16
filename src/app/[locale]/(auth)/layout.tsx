import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { AuthTemplate } from '@/components/templates';
import { env } from '@/config/env';

interface AuthLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

/** Shared layout of the sign-in pages (brand panel on desktop, card on tablet). */
export default async function AuthLayout({ children, params }: AuthLayoutProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth' });
  return (
    <AuthTemplate
      appName={env.appName}
      backLabel={t('backToSite')}
      panelTitle={t('panel.title')}
      panelSubtitle={t('panel.subtitle')}
      highlights={[t('panel.highlight1'), t('panel.highlight2'), t('panel.highlight3')]}
      copyright={t('panel.copyright', { appName: env.appName, year: new Date().getFullYear() })}
    >
      {children}
    </AuthTemplate>
  );
}
