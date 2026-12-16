import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Icon, type IconName } from '@/components/atoms';

interface Props {
  params: Promise<{ locale: string }>;
}

const CHANNELS: { key: string; icon: IconName }[] = [
  { key: 'support', icon: 'mail' },
  { key: 'office', icon: 'building' },
  { key: 'hours', icon: 'clock' },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'public.contact' });
  return { title: t('title') };
}

/**
 * Static contact information. A contact FORM is intentionally not included: accepting
 * anonymous input needs anti-spam, rate limiting and data protection decisions first.
 */
export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'public.contact' });
  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 py-16 tablet:px-6 tablet:py-20">
      <header className="max-w-2xl space-y-4">
        <p className="text-sm font-semibold text-accent">{t('eyebrow')}</p>
        <h1 className="text-3xl font-bold tracking-tight text-fg tablet:text-4xl">{t('title')}</h1>
        <p className="text-lg text-fg-muted">{t('lead')}</p>
      </header>
      <ul className="grid gap-4 tablet:grid-cols-3">
        {CHANNELS.map(({ key, icon }) => (
          <li key={key} className="space-y-3 rounded-xl border border-line bg-surface p-6">
            <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-accent">
              <Icon name={icon} />
            </span>
            <h2 className="font-semibold text-fg">{t(`${key}.title`)}</h2>
            <p className="text-sm text-fg-muted">{t(`${key}.body`)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
