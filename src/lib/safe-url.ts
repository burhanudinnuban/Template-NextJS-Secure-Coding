// Validation of URLs that come from users or administrators (open redirect, stored XSS).

// ---------- Redirect targets (`?next=`) ----------

/**
 * Validates a redirect target taken from user input (e.g. `?next=/files`).
 *
 * Only same-site relative paths are allowed, which prevents OPEN REDIRECT attacks such as
 * `?next=https://evil.example`, `?next=//evil.example`, `?next=/\evil.example` or tricks
 * that only become `//evil.example` after normalisation (`/.//evil.example`).
 */
export function getSafeRedirectPath(value: unknown, fallback: string): string {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) {
    return fallback;
  }
  if (!isSafeRelativePath(value)) {
    return fallback;
  }
  // Reject control characters (header/URL injection).
  if (/[\u0000-\u001f\u007f]/.test(value)) {
    return fallback;
  }
  try {
    const base = 'https://same-origin.invalid';
    const url = new URL(value, base);
    if (url.origin !== base) {
      return fallback;
    }
    const normalised = `${url.pathname}${url.search}${url.hash}`;
    // Check AGAIN after normalisation: "/a/..//evil.example" becomes "//evil.example".
    return isSafeRelativePath(normalised) ? normalised : fallback;
  } catch {
    return fallback;
  }
}

/** Absolute path on this site — not protocol-relative, no backslashes. */
export function isSafeRelativePath(path: string): boolean {
  return path.startsWith('/') && !path.startsWith('//') && !path.includes('\\');
}

// ---------- Menu links configured by administrators ----------

/**
 * Menu links are configured by administrators at runtime and rendered for every user, so
 * they are treated as untrusted input (stored XSS / phishing protection). Same rules as the
 * backend (`isSafeMenuPath`), applied again before anything is rendered as a link:
 *   - an internal path in lower-case kebab-case segments (`/`, `/work-orders/open`), or
 *   - an absolute `https://` URL without credentials.
 * `javascript:`, `data:`, `//host`, `..`, back-slashes and query strings are rejected.
 */
const INTERNAL_PATH = /^\/(?:[a-z0-9]|(?<=[a-z0-9])[-/](?=[a-z0-9]))*$/;
const MAX_LENGTH = 500;

export function isSafeMenuHref(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_LENGTH) {
    return false;
  }
  return INTERNAL_PATH.test(value) || isSafeExternalUrl(value);
}

export function isExternalHref(value: string): boolean {
  return value.startsWith('https://');
}

function isSafeExternalUrl(value: string): boolean {
  if (!value.startsWith('https://') || /[\s<>"'`\\]/.test(value)) {
    return false;
  }
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname.length > 0 && !url.username && !url.password;
  } catch {
    return false;
  }
}
