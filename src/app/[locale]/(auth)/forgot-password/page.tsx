import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Icon } from '@/components/atoms';
import { PageHeader } from '@/components/molecules';
import { ROUTES } from '@/config/routes';
import { ForgotPasswordForm } from '@/features/auth';
import { Link } from '@/i18n/navigation';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth.forgotPassword' });
  return { title: t('title') };
}

export default async function ForgotPasswordPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'auth.forgotPassword' });
  return (
    <div className="space-y-8">
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <ForgotPasswordForm />
      <Link
        href={ROUTES.login}
        className="flex items-center justify-center gap-1.5 text-sm font-medium text-accent hover:underline"
      >
        <Icon name="arrow-left" size={16} />
        {t('backToLogin')}
      </Link>
    </div>
  );
}
