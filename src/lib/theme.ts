/**
 * Light / dark / system theme preference.
 *
 * Stored in a cookie (not Web Storage) so the SERVER can render the chosen theme straight
 * away — no flash and no inline script (keeps the strict CSP). The value is not sensitive;
 * it is still validated against an allow-list before it is used as a class name.
 *
 * - "light" / "dark": rendered as that class on <html>
 * - "system" (or no cookie): no class — `prefers-color-scheme` decides (see globals.css)
 */
export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const;

export type ThemePreference = (typeof THEME_PREFERENCES)[number];

export const THEME_COOKIE = 'theme';

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export function parseThemePreference(value: string | undefined | null): ThemePreference {
  return value === 'light' || value === 'dark' ? value : 'system';
}

/** Class for <html>: "light", "dark" or undefined (follow the operating system). */
export function themeClassName(preference: ThemePreference): 'light' | 'dark' | undefined {
  return preference === 'system' ? undefined : preference;
}

/** Browser only: current preference from the cookie. */
export function readThemePreference(): ThemePreference {
  const entry = document.cookie.split('; ').find((cookie) => cookie.startsWith(`${THEME_COOKIE}=`));
  return parseThemePreference(entry?.slice(THEME_COOKIE.length + 1));
}

/** Browser only: remember the preference and apply it immediately (no reload). */
export function applyThemePreference(preference: ThemePreference): void {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie =
    preference === 'system'
      ? `${THEME_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`
      : `${THEME_COOKIE}=${preference}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax${secure}`;

  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  const className = themeClassName(preference);
  if (className) {
    root.classList.add(className);
  }
}
