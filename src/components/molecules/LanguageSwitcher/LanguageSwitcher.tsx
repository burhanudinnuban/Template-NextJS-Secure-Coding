'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { type AppLocale, routing } from '@/i18n/routing';
import { Select } from '@/components/atoms';

/**
 * Switches the UI language while staying on the same page. Give it a width that fits the
 * longest language name (`className="w-52"`) or `w-full` inside panels.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations('language');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  return (
    <Select
      aria-label={t('label')}
      startIcon="globe"
      compact
      className={className}
      value={locale}
      disabled={isPending}
      options={routing.locales.map((value) => ({ value, label: t(value) }))}
      onChange={(event) => {
        const nextLocale = event.target.value as AppLocale;
        startTransition(() => router.replace(pathname, { locale: nextLocale }));
      }}
    />
  );
}
