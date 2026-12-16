/** Application routes (without the locale prefix — next-intl adds it). */
export const ROUTES = {
  home: '/',
  about: '/about',
  contact: '/contact',
  login: '/login',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  dashboard: '/dashboard',
  users: '/users',
  roles: '/roles',
  menus: '/menus',
  files: '/files',
  profile: '/profile',
  ipWhitelist: '/ip-whitelist',
  auditLogs: '/audit-logs',
  analytics: '/analytics',
  securityAlerts: '/security-alerts',
} as const;

/** Routes that require a session. The proxy redirects to the login page when there is none. */
export const PROTECTED_ROUTE_PREFIXES = [
  ROUTES.dashboard,
  ROUTES.users,
  ROUTES.roles,
  ROUTES.menus,
  ROUTES.files,
  ROUTES.profile,
  ROUTES.ipWhitelist,
  ROUTES.auditLogs,
  ROUTES.analytics,
  ROUTES.securityAlerts,
  // <generator:protected-routes>
];

/**
 * Routes only for visitors without a session (redirect to the dashboard otherwise).
 * Forgot/reset password are deliberately NOT here: a reset link must keep working even if
 * the browser still holds an (old) session.
 */
export const GUEST_ONLY_ROUTES = [ROUTES.login];

/**
 * Cookie set by the backend while a session exists. It carries no secret and grants no
 * access — it only lets the proxy redirect quickly. Real authorization is always done
 * by the backend. Over HTTPS the backend uses a browser-enforced prefix (__Host-/__Secure-).
 */
export const SESSION_HINT_COOKIES = ['__Host-has_session', '__Secure-has_session', 'has_session'];
