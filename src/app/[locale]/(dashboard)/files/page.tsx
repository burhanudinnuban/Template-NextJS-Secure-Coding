import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Card } from '@/components/atoms';
import { PageHeader } from '@/components/molecules';
import { FilesTable, FileUploader } from '@/features/files';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'files' });
  return { title: t('title') };
}

export default async function FilesPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'files' });
  return (
    <>
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <Card>
        <FileUploader />
      </Card>
      <FilesTable />
    </>
  );
}
