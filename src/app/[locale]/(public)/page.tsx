import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { buttonClassName, Icon, type IconName } from '@/components/atoms';
import { env } from '@/config/env';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

interface Props {
  params: Promise<{ locale: string }>;
}

const FEATURES: { key: string; icon: IconName }[] = [
  { key: 'security', icon: 'shield' },
  { key: 'access', icon: 'key' },
  { key: 'modular', icon: 'layers' },
  { key: 'language', icon: 'globe' },
  { key: 'devices', icon: 'monitor' },
  { key: 'theme', icon: 'moon' },
];

const STATS = ['owasp', 'audit', 'languages'] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'public.home' });
  return { title: { absolute: `${env.appName} · ${t('metaTitle')}` } };
}

/** Decorative preview of the dashboard (hidden from assistive technology). */
function DashboardPreview() {
  return (
    <div
      aria-hidden="true"
      className="relative rounded-2xl border border-line bg-surface p-3 shadow-2xl shadow-brand-900/10"
    >
      <div className="flex gap-3">
        <div className="hidden w-28 shrink-0 space-y-2 rounded-xl bg-brand-950 p-3 tablet:block">
          <div className="h-2 w-12 rounded-full bg-white/40" />
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="h-2 rounded-full bg-white/15" />
          ))}
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-14 rounded-xl bg-gradient-to-r from-brand-700 to-brand-500" />
          <div className="grid grid-cols-3 gap-2">
            {['bg-emerald-500', 'bg-brand-500', 'bg-amber-500'].map((tone) => (
              <div key={tone} className="space-y-2 rounded-lg border border-line p-2.5">
                <div className={`size-5 rounded-md ${tone} opacity-80`} />
                <div className="h-2 w-3/4 rounded-full bg-surface-hover" />
              </div>
            ))}
          </div>
          <div className="space-y-2 rounded-lg border border-line p-2.5">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-2">
                <div className="size-5 rounded-full bg-surface-hover" />
                <div className="h-2 flex-1 rounded-full bg-surface-hover" />
                <div className="h-2 w-10 rounded-full bg-emerald-500/40" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Landing page. Layout per device:
 *   mobile  → text, buttons and preview stacked; features in 1 column
 *   tablet  → features in 2 columns
 *   desktop → text next to the preview; features in 3 columns
 */
export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'public.home' });
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_top_right,var(--color-brand-100),transparent)] dark:bg-[radial-gradient(60rem_30rem_at_top_right,color-mix(in_oklab,var(--color-brand-700)_25%,transparent),transparent)]"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 tablet:px-6 tablet:py-20 desktop:grid-cols-2 desktop:py-24">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-accent-line bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
              <Icon name="shield" size={14} />
              {t('eyebrow')}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-fg tablet:text-4xl desktop:text-5xl">
              {t('title')}
            </h1>
            <p className="max-w-xl text-base text-fg-muted tablet:text-lg">{t('subtitle')}</p>
            <div className="flex flex-col gap-3 tablet:flex-row">
              <Link href={ROUTES.login} className={buttonClassName({ size: 'lg' })}>
                <Icon name="lock" size={16} />
                {t('primaryCta')}
              </Link>
              <Link
                href={ROUTES.about}
                className={buttonClassName({ variant: 'secondary', size: 'lg' })}
              >
                {t('secondaryCta')}
                <Icon name="arrow-right" size={16} />
              </Link>
            </div>
            <dl className="grid grid-cols-3 gap-4 border-t border-line pt-6">
              {STATS.map((key) => (
                <div key={key}>
                  <dt className="text-xs text-fg-muted">{t(`stats.${key}.label`)}</dt>
                  <dd className="text-xl font-semibold text-fg">{t(`stats.${key}.value`)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <DashboardPreview />
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-10 px-4 py-16 tablet:px-6 tablet:py-20">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-2xl font-bold tracking-tight text-fg tablet:text-3xl">
            {t('features.title')}
          </h2>
          <p className="text-fg-muted">{t('features.subtitle')}</p>
        </div>
        <ul className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
          {FEATURES.map(({ key, icon }) => (
            <li
              key={key}
              className="space-y-3 rounded-xl border border-line bg-surface p-6 transition-shadow hover:shadow-md"
            >
              <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-accent">
                <Icon name={icon} />
              </span>
              <h3 className="font-semibold text-fg">{t(`features.${key}.title`)}</h3>
              <p className="text-sm text-fg-muted">{t(`features.${key}.description`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-4 pb-16 tablet:px-6 tablet:pb-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-2xl bg-brand-950 p-8 text-white tablet:p-10 desktop:flex-row desktop:items-center desktop:justify-between">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">{t('cta.title')}</h2>
            <p className="max-w-xl text-brand-100">{t('cta.subtitle')}</p>
          </div>
          <Link
            href={ROUTES.login}
            // Custom look (white on the dark band) — `cn` does not merge conflicting classes,
            // so a full class list is used instead of overriding a button variant.
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-white px-5 font-medium text-brand-950 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {t('cta.button')}
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
