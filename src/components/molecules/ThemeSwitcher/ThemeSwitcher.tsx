'use client';

import { useTranslations } from 'next-intl';
import { useState, useSyncExternalStore } from 'react';
import {
  applyThemePreference,
  readThemePreference,
  THEME_PREFERENCES,
  type ThemePreference,
} from '@/lib/theme';
import { cn } from '@/lib/utils';
import { Icon, type IconName } from '@/components/atoms';

const ICONS: Record<ThemePreference, IconName> = {
  light: 'sun',
  dark: 'moon',
  system: 'monitor',
};

/** `useSyncExternalStore` subscription that never fires (the value cannot change). */
const subscribeNever = () => () => undefined;

/** Light / dark / system switch (segmented control). The choice is kept in a cookie. */
export function ThemeSwitcher({ className }: { className?: string }) {
  const t = useTranslations('theme');
  // The cookie can only be read in the browser; the server renders "system" as selected.
  const stored = useSyncExternalStore(subscribeNever, readThemePreference, () => 'system' as const);
  const [chosen, setChosen] = useState<ThemePreference | null>(null);
  const current = chosen ?? stored;

  return (
    <div
      role="radiogroup"
      aria-label={t('label')}
      className={cn('inline-flex rounded-lg bg-surface-hover p-0.5', className)}
    >
      {THEME_PREFERENCES.map((preference) => {
        const selected = preference === current;
        return (
          <button
            key={preference}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={t(preference)}
            title={t(preference)}
            onClick={() => {
              applyThemePreference(preference);
              setChosen(preference);
            }}
            className={cn(
              'grid size-8 place-items-center rounded-md transition-colors',
              'focus-visible:outline-2 focus-visible:outline-brand-600',
              selected ? 'bg-surface text-fg shadow-xs' : 'text-fg-muted hover:text-fg',
            )}
          >
            <Icon name={ICONS[preference]} size={16} />
          </button>
        );
      })}
    </div>
  );
}
