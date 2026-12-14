export interface CspOptions {
  nonce: string;
  /** Adds 'unsafe-eval' (React uses eval() for better error stacks in development only). */
  isDevelopment: boolean;
  /** Only when served over HTTPS — on plain http://localhost it would break asset loading. */
  upgradeInsecureRequests: boolean;
}

/**
 * Builds a strict Content-Security-Policy with a per-request nonce.
 *
 *  - Only scripts carrying the nonce may run ('strict-dynamic' lets them load their chunks).
 *    No 'unsafe-inline' and no 'unsafe-eval' in production -> injected scripts (XSS) are blocked.
 *  - The page may only talk to its own origin (all API calls go through the /api BFF proxy).
 *  - The page cannot be framed (clickjacking).
 */
export function buildContentSecurityPolicy({
  nonce,
  isDevelopment,
  upgradeInsecureRequests,
}: CspOptions): string {
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      ...(isDevelopment ? ["'unsafe-eval'"] : []),
    ],
    'style-src': ["'self'", `'nonce-${nonce}'`],
    'img-src': ["'self'", 'blob:', 'data:'],
    'font-src': ["'self'"],
    'connect-src': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
    ...(upgradeInsecureRequests ? { 'upgrade-insecure-requests': [] } : {}),
  };

  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(' '))
    .join('; ');
}

/** Cryptographically random nonce, unique per request. */
export function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}
