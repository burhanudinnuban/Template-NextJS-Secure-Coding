import type { Action } from '@reduxjs/toolkit';

const SENSITIVE_KEYS = new Set([
  'password',
  'currentPassword',
  'newPassword',
  'confirmPassword',
  'token',
]);

function redact(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value && typeof value === 'object' && !(value instanceof Blob)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        SENSITIVE_KEYS.has(key) ? '[REDACTED]' : redact(item),
      ]),
    );
  }
  return value;
}

/**
 * Hides passwords/tokens from Redux DevTools (development only — DevTools are disabled in
 * production). Credentials pass through actions (e.g. loginRequested) but are never stored.
 */
export function sanitizeAction<A extends Action>(action: A): A {
  return redact(action) as A;
}
