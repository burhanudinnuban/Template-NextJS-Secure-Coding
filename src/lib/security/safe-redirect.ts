/**
 * Validates a redirect target taken from user input (e.g. `?next=/files`).
 *
 * Only same-site relative paths are allowed, which prevents OPEN REDIRECT attacks such as
 * `?next=https://evil.example`, `?next=//evil.example` or `?next=/\evil.example`.
 */
export function getSafeRedirectPath(value: unknown, fallback: string): string {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) {
    return fallback;
  }
  // Must be an absolute path on this site — not protocol-relative, no backslashes.
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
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
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
