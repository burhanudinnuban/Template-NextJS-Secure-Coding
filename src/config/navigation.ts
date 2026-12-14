import type { Role } from '@/features/auth/types';
import { ROUTES } from './routes';

export interface NavigationItem {
  /** Key in the `nav` namespace of src/i18n/messages/<locale>.json */
  labelKey: string;
  href: string;
  /** Visible only for these roles. Omit = every authenticated user. */
  roles?: Role[];
}

/**
 * Sidebar menu. Hiding a menu item is ONLY a UX choice — the backend enforces access.
 * `npm run generate:feature` appends new entries before the marker.
 */
export const NAVIGATION_ITEMS: NavigationItem[] = [
  { labelKey: 'dashboard', href: ROUTES.dashboard },
  { labelKey: 'files', href: ROUTES.files },
  { labelKey: 'users', href: ROUTES.users, roles: ['admin'] },
  { labelKey: 'profile', href: ROUTES.profile },
  // <generator:navigation>
];
