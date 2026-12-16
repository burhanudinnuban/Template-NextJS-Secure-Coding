import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Card, CardHeader } from '@/components/atoms';
import { PageHeader } from '@/components/molecules';
import { PERMISSIONS } from '@/config/permissions';
import { PermissionGate } from '@/features/auth';
import { FilesTable, FileUploader } from '@/features/files';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'files' });
  return { title: t('title') };
}

/** Upload card above the list (mobile & tablet), next to it on desktop. */
export default async function FilesPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'files' });
  return (
    <>
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <PermissionGate allOf={[PERMISSIONS.files.read]}>
        <div className="grid items-start gap-6 desktop:grid-cols-3">
          <PermissionGate allOf={[PERMISSIONS.files.write]} fallback={null}>
            <Card className="space-y-5 desktop:sticky desktop:top-24">
              <CardHeader title={t('uploadTitle')} description={t('uploadSubtitle')} />
              <FileUploader />
            </Card>
          </PermissionGate>
          <div className="min-w-0 desktop:col-span-2">
            <FilesTable />
          </div>
        </div>
      </PermissionGate>
    </>
  );
}
