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
