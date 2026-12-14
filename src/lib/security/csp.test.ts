import { buildContentSecurityPolicy, generateNonce } from './csp';

describe('Content-Security-Policy', () => {
  it('allows only nonce scripts and never unsafe-inline / unsafe-eval in production', () => {
    const csp = buildContentSecurityPolicy({
      nonce: 'abc123',
      isDevelopment: false,
      upgradeInsecureRequests: true,
    });

    expect(csp).toContain("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain('upgrade-insecure-requests');
  });

  it('allows unsafe-eval only in development (React debugging)', () => {
    const csp = buildContentSecurityPolicy({
      nonce: 'n',
      isDevelopment: true,
      upgradeInsecureRequests: false,
    });
    expect(csp).toContain("'unsafe-eval'");
    expect(csp).not.toContain('upgrade-insecure-requests');
  });

  it('generates a different nonce for every request', () => {
    expect(generateNonce()).not.toBe(generateNonce());
  });
});
