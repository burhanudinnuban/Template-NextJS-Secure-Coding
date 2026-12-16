/**
 * Permission codes checked by the UI. They mirror the backend catalog
 * (backend: src/modules/access-control/permission-catalog.ts) — the backend stays the
 * source of truth and enforces every one of them; the UI only hides what would fail.
 *
 * Administrators decide which roles hold which permission in the Roles page.
 * `npm run generate:feature` appends new entries before the marker.
 */
export const PERMISSIONS = {
  users: {
    read: 'users.read',
    create: 'users.create',
    update: 'users.update',
    delete: 'users.delete',
  },
  roles: { read: 'roles.read', manage: 'roles.manage' },
  menus: { read: 'menus.read', manage: 'menus.manage' },
  files: { read: 'files.read', write: 'files.write', manageAll: 'files.manage-all' },
  audit: { read: 'audit.read' },
  integrations: { read: 'integrations.read' },
  ipWhitelist: { read: 'ip-whitelist.read', manage: 'ip-whitelist.manage' },
  analytics: { read: 'analytics.read' },
  securityAlerts: { read: 'security-alerts.read', manage: 'security-alerts.manage' },
  // <generator:permissions>
} as const;

type ValuesOf<T> = T[keyof T];
/** Known permission codes (the backend may know more; unknown codes are simply strings). */
export type KnownPermission = ValuesOf<{
  [G in keyof typeof PERMISSIONS]: ValuesOf<(typeof PERMISSIONS)[G]>;
}>;
