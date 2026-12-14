import { defineRouting } from 'next-intl/routing';

/**
 * Supported languages. To add a language:
 *   1. add it to `locales`
 *   2. create `src/i18n/messages/<locale>.json` with the same keys as `src/i18n/messages/id.json`
 *   3. add its label to the `language` namespace of every messages file
 */
export const routing = defineRouting({
  locales: ['id', 'en'],
  defaultLocale: 'id',
  localePrefix: 'always',
  localeCookie: {
    // Preference cookie only (not sensitive).
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
  },
});

export type AppLocale = (typeof routing.locales)[number];
