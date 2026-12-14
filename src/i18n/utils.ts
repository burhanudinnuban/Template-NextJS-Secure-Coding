import { routing } from './routing';

/** "/en/files?x=1" -> "/files?x=1" (next-intl navigation adds the locale itself). */
export function stripLocalePrefix(path: string): string {
  for (const locale of routing.locales) {
    if (path === `/${locale}`) {
      return '/';
    }
    if (path.startsWith(`/${locale}/`) || path.startsWith(`/${locale}?`)) {
      return path.slice(locale.length + 1) || '/';
    }
  }
  return path;
}
