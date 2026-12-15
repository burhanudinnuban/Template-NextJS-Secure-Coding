import { stripLocalePrefix } from '@/i18n/utils';
import { getSafeRedirectPath } from './safe-redirect';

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
