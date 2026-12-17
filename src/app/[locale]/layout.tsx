import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { env } from '@/config/env';
import { ServiceStatusNotice } from '@/features/serviceStatus';
import { AppToaster } from '@/features/toast';
import { routing } from '@/i18n/routing';
import { parseThemePreference, THEME_COOKIE, themeClassName } from '@/lib/theme';
import { StoreProvider } from '@/store/StoreProvider';
import '../globals.css';

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: Omit<LocaleLayoutProps, 'children'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'app' });
  return {
    title: { default: env.appName, template: `%s · ${env.appName}` },
    description: t('description'),
    // Internal application: keep it out of search engines.
    robots: { index: false, follow: false },
  };
}

/** Browser chrome colour follows the light / dark theme. */
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#020617' },
  ],
};

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  // Render every page per request: required by the per-request CSP nonce (see src/proxy.ts).
  await connection();

  // Theme chosen by the user (allow-listed: "light" | "dark"); otherwise the OS decides.
  const theme = parseThemePreference((await cookies()).get(THEME_COOKIE)?.value);

  return (
    <html lang={locale} className={themeClassName(theme)} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider>
          <StoreProvider>
            {children}
            <AppToaster />
            <ServiceStatusNotice />
          </StoreProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
