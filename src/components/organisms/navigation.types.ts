import type { IconName } from '@/components/atoms';

/** One entry of a navigation menu (sidebar or top navigation). */
export interface NavigationItem {
  key: string;
  label: string;
  /** Validated link target. Omitted for a group that only holds children. */
  href?: string;
  icon?: IconName;
  external?: boolean;
  children?: NavigationItem[];
}

/** `/users` is active on `/users` and `/users/123`; `/` only on the home page itself. */
export function isActivePath(pathname: string, href: string | undefined): boolean {
  if (!href || href.startsWith('https://')) {
    return false;
  }
  if (href === '/') {
    return pathname === '/';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
