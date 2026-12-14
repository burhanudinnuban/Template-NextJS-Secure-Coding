import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHeader } from '@/components/molecules';
import { RoleGate } from '@/features/auth';
import { CreateUserForm, UsersTable } from '@/features/users';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'users' });
  return { title: t('title') };
}

export default async function UsersPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'users' });
  return (
    <>
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <RoleGate roles={['admin']}>
        <CreateUserForm />
        <UsersTable />
      </RoleGate>
    </>
  );
}
