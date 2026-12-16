import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/molecules';
import { PERMISSIONS } from '@/config/permissions';
import { PermissionGate } from '@/features/auth';
import { SecurityAlertsView } from '@/features/securityAlerts';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'securityAlerts' });
  return { title: t('title') };
}

export default async function SecurityAlertsPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'securityAlerts' });
  return (
    <>
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <PermissionGate allOf={[PERMISSIONS.securityAlerts.read]}>
        <SecurityAlertsView />
      </PermissionGate>
    </>
  );
}
