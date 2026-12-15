import { isSafeRelativePath } from '@/lib/security/safe-redirect';
import { routing } from './routing';

/**
 * "/en/files?x=1" -> "/files?x=1" (next-intl navigation adds the locale itself).
 * Returns "/" if stripping would produce an unsafe path (e.g. "/id//evil.example").
 */
export function stripLocalePrefix(path: string): string {
  let result = path;
  for (const locale of routing.locales) {
    if (path === `/${locale}`) {
      result = '/';
      break;
    }
    if (path.startsWith(`/${locale}/`) || path.startsWith(`/${locale}?`)) {
      result = path.slice(locale.length + 1) || '/';
      break;
    }
  }
  if (result.startsWith('?')) {
    result = `/${result}`;
  }
  return isSafeRelativePath(result) ? result : '/';
}
