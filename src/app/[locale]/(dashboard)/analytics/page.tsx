import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/molecules';
import { PERMISSIONS } from '@/config/permissions';
import { ApiTrafficDashboard } from '@/features/analytics';
import { PermissionGate } from '@/features/auth';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'analytics' });
  return { title: t('title') };
}

export default async function AnalyticsPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'analytics' });
  return (
    <>
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <PermissionGate allOf={[PERMISSIONS.analytics.read]}>
        <ApiTrafficDashboard />
      </PermissionGate>
    </>
  );
}
