import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Icon, type IconName } from '@/components/atoms';

interface Props {
  params: Promise<{ locale: string }>;
}

const SECTIONS: { key: string; icon: IconName }[] = [
  { key: 'principles', icon: 'shield' },
  { key: 'standards', icon: 'check-circle' },
  { key: 'extend', icon: 'layers' },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'public.about' });
  return { title: t('title') };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'public.about' });
  return (
    <article className="mx-auto max-w-4xl space-y-12 px-4 py-16 tablet:px-6 tablet:py-20">
      <header className="max-w-2xl space-y-4">
        <p className="text-sm font-semibold text-accent">{t('eyebrow')}</p>
        <h1 className="text-3xl font-bold tracking-tight text-fg tablet:text-4xl">{t('title')}</h1>
        <p className="text-lg text-fg-muted">{t('lead')}</p>
      </header>
      <div className="grid gap-4 tablet:grid-cols-3">
        {SECTIONS.map(({ key, icon }) => (
          <section key={key} className="space-y-3 rounded-xl border border-line bg-surface p-6">
            <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-accent">
              <Icon name={icon} />
            </span>
            <h2 className="font-semibold text-fg">{t(`${key}.title`)}</h2>
            <p className="text-sm text-fg-muted">{t(`${key}.body`)}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
