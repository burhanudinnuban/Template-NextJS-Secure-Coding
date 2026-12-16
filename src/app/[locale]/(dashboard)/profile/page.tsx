import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Card, CardHeader } from '@/components/atoms';
import { PageHeader } from '@/components/molecules';
import {
  ChangePasswordForm,
  EditProfileForm,
  LogoutAllButton,
  ProfileCard,
  SessionsList,
  TwoFactorCard,
} from '@/features/auth';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'profile' });
  return { title: t('title') };
}

/** Summary card on the left (desktop) or on top (mobile & tablet), forms next to / below it. */
export default async function ProfilePage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'profile' });
  const tPassword = await getTranslations({ locale, namespace: 'auth.changePassword' });
  return (
    <>
      <PageHeader title={t('title')} subtitle={t('subtitle')} />
      <div className="grid items-start gap-6 desktop:grid-cols-3">
        <div className="desktop:sticky desktop:top-24">
          <ProfileCard />
        </div>
        <div className="space-y-6 desktop:col-span-2">
          <Card className="space-y-5">
            <CardHeader title={t('edit.title')} description={t('edit.subtitle')} />
            <EditProfileForm />
          </Card>
          <Card className="space-y-5">
            <CardHeader title={tPassword('title')} description={tPassword('subtitle')} />
            <ChangePasswordForm />
          </Card>
          <Card className="space-y-5">
            <CardHeader title={t('mfa.title')} description={t('mfa.subtitle')} />
            <TwoFactorCard />
          </Card>
          <Card className="space-y-5">
            <CardHeader
              title={t('sessions.title')}
              description={t('sessions.subtitle')}
              actions={<LogoutAllButton />}
            />
            <SessionsList />
          </Card>
        </div>
      </div>
    </>
  );
}
