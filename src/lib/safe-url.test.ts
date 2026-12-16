import { stripLocalePrefix } from '@/i18n/utils';
import { getSafeRedirectPath, isSafeMenuHref } from './safe-url';

describe('getSafeRedirectPath (open redirect protection)', () => {
  const fallback = '/dashboard';

  it.each([
    ['/files', '/files'],
    ['/users?page=2', '/users?page=2'],
    ['/en/files#top', '/en/files#top'],
    ['/a/../files', '/files'],
  ])('accepts same-site path %s', (input, expected) => {
    expect(getSafeRedirectPath(input, fallback)).toBe(expected);
  });

  it.each([
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    'javascript:alert(1)',
    'files',
    '/files\r\nSet-Cookie: x=1',
    // Only become protocol-relative after normalisation:
    '/.//evil.example',
    '/a/..//evil.example',
    '/%2e//evil.example',
    '',
    undefined,
    ['/files'],
  ])('rejects %j', (input) => {
    expect(getSafeRedirectPath(input, fallback)).toBe(fallback);
  });
});

describe('stripLocalePrefix', () => {
  it.each([
    ['/id/files', '/files'],
    ['/en', '/'],
    ['/en?x=1', '/?x=1'],
    ['/files', '/files'],
    // Stripping must never produce a protocol-relative URL.
    ['/id//evil.example', '/'],
  ])('%s -> %s', (input, expected) => {
    expect(stripLocalePrefix(input)).toBe(expected);
  });
});

describe('isSafeMenuHref', () => {
  it.each(['/', '/about', '/work-orders', '/reports/monthly-2026', 'https://www.example.com/x'])(
    'accepts %s',
    (value) => {
      expect(isSafeMenuHref(value)).toBe(true);
    },
  );

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    '//evil.example',
    '/\\evil.example',
    '/../admin',
    '/about?x=1',
    '/About',
    '/reports/',
    '/a--b',
    'about',
    'http://insecure.example',
    'https://user:pass@example.com',
    'https://example.com/"onmouseover="x',
    '',
    `/${'a'.repeat(600)}`,
  ])('rejects %s', (value) => {
    expect(isSafeMenuHref(value)).toBe(false);
  });

  it('rejects non-strings', () => {
    expect(isSafeMenuHref(undefined)).toBe(false);
    expect(isSafeMenuHref({ toString: () => '/' })).toBe(false);
  });
});
