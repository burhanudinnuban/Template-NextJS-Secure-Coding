/** Application routes (without the locale prefix — next-intl adds it). */
export const ROUTES = {
  home: '/',
  login: '/login',
  dashboard: '/dashboard',
  users: '/users',
  files: '/files',
  profile: '/profile',
} as const;

/** Routes that require a session. The proxy redirects to the login page when there is none. */
export const PROTECTED_ROUTE_PREFIXES = [
  ROUTES.dashboard,
  ROUTES.users,
  ROUTES.files,
  ROUTES.profile,
  // <generator:protected-routes>
];

/** Routes only for visitors without a session (redirect to the dashboard otherwise). */
export const GUEST_ONLY_ROUTES = [ROUTES.login];

/**
 * Cookie set by the backend while a session exists. It carries no secret and grants no
 * access — it only lets the proxy redirect quickly. Real authorization is always done
 * by the backend.
 */
export const SESSION_HINT_COOKIE = 'has_session';
