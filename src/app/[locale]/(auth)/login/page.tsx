import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Alert, PageHeader } from '@/components/molecules';
import { ROUTES } from '@/config/routes';
import { LoginForm } from '@/features/auth';
import { stripLocalePrefix } from '@/i18n/utils';
import { getSafeRedirectPath } from '@/lib/safe-url';

interface LoginPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const NOTICES = {
  'session-expired': 'notice.sessionExpired',
  'password-changed': 'notice.passwordChanged',
} as const;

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
  const noticeKey =
    reason && Object.hasOwn(NOTICES, reason) ? NOTICES[reason as keyof typeof NOTICES] : null;

  return (
    <div className="space-y-8">
      <PageHeader title={t('heading')} subtitle={t('subtitle')} />
      {noticeKey && <Alert variant="info">{t(noticeKey)}</Alert>}
      <LoginForm redirectTo={redirectTo} />
    </div>
  );
}
