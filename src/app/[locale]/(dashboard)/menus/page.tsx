import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/molecules';
import { PERMISSIONS } from '@/config/permissions';
import { PermissionGate } from '@/features/auth';
import { MenusManager } from '@/features/menus';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'menus' });
  return { title: t('title') };
}

export default async function MenusPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'menus' });
  return (
    <>
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <PermissionGate allOf={[PERMISSIONS.menus.read]}>
        <MenusManager />
      </PermissionGate>
    </>
  );
}
