import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Card, Heading } from '@/components/atoms';
import { PageHeader } from '@/components/molecules';
import { ChangePasswordForm } from '@/features/auth';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'profile' });
  return { title: t('title') };
}

export default async function ProfilePage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'profile' });
  const tPassword = await getTranslations({ locale, namespace: 'auth.changePassword' });
  return (
    <>
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <Card className="space-y-4">
        <Heading level={2}>{tPassword('title')}</Heading>
        <ChangePasswordForm />
      </Card>
    </>
  );
}
