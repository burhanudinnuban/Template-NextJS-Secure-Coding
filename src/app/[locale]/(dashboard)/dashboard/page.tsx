import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Card, CardHeader, Icon } from '@/components/atoms';
import { AccountStats, WelcomeCard } from '@/features/auth';
import { QuickLinks } from '@/features/navigation';

interface Props {
  params: Promise<{ locale: string }>;
}

const TIPS = ['password', 'signOut', 'sessions'] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'dashboard' });
  return { title: t('title') };
}

/**
 * Overview. Layout per device:
 *   mobile  → everything stacked
 *   tablet  → stats in 2 columns
 *   desktop → stats in 4 columns, quick links (2/3) next to the security tips (1/3)
 */
export default async function DashboardPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'dashboard' });
  return (
    <>
      <WelcomeCard />
      <AccountStats />
      <div className="grid gap-6 desktop:grid-cols-3">
        <div className="desktop:col-span-2">
          <QuickLinks />
        </div>
        <Card className="space-y-5">
          <CardHeader title={t('security.title')} description={t('security.subtitle')} />
          <ul className="space-y-4">
            {TIPS.map((tip) => (
              <li key={tip} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <Icon name="check" size={16} />
                </span>
                <p className="text-sm text-fg-soft">{t(`security.${tip}`)}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
