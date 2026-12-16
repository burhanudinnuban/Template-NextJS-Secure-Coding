import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/molecules';
import { PERMISSIONS } from '@/config/permissions';
import { PermissionGate } from '@/features/auth';
import { RolesManager } from '@/features/roles';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'roles' });
  return { title: t('title') };
}

export default async function RolesPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'roles' });
  return (
    <>
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <PermissionGate allOf={[PERMISSIONS.roles.read]}>
        <RolesManager />
      </PermissionGate>
    </>
  );
}
