import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

/**
 * Locale-aware navigation helpers. ALWAYS import Link/useRouter/redirect from here
 * (not from `next/link` / `next/navigation`) so the current language is kept.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
