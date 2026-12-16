import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { type AppLocale, routing } from './routing';

/** Static imports only (typed, no file path built from request data). */
const MESSAGES = {
  id: () => import('./messages/id.json'),
  en: () => import('./messages/en.json'),
} satisfies Record<AppLocale, () => Promise<{ default: Record<string, unknown> }>>;

/** Loads the messages of the requested locale for Server Components. */
// eslint-disable-next-line @typescript-eslint/no-deprecated -- `next/root-params` (the replacement) is still experimental in Next.js 16; migrate once it is stable.
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: (await MESSAGES[locale]()).default,
    timeZone: 'Asia/Jakarta',
  };
});
