import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/molecules';
import { AuthTemplate } from '@/components/templates';
import { env } from '@/config/env';
import { ROUTES } from '@/config/routes';
import { LoginForm } from '@/features/auth';
import { stripLocalePrefix } from '@/i18n/utils';
import { getSafeRedirectPath } from '@/lib/security/safe-redirect';

interface LoginPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export async function generateMetadata({ params }: LoginPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth.login' });
  return { title: t('title') };
}

export default async function LoginPage({ params, searchParams }: LoginPageProps) {
  const { locale } = await params;
  const query = await searchParams;
  const t = await getTranslations({ locale, namespace: 'auth.login' });

  // `next` comes from the URL (user controlled) -> validate it (open redirect protection).
  const redirectTo = stripLocalePrefix(getSafeRedirectPath(first(query.next), ROUTES.dashboard));
  const reason = first(query.reason);
  const notice =
    reason === 'session-expired'
      ? t('notice.sessionExpired')
      : reason === 'password-changed'
        ? t('notice.passwordChanged')
        : null;

  return (
    <AuthTemplate appName={env.appName} title={t('title')} subtitle={t('subtitle')}>
      {notice && <Alert variant="info">{notice}</Alert>}
      <LoginForm redirectTo={redirectTo} />
    </AuthTemplate>
  );
}
