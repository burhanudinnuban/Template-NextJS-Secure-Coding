import { getSafeRedirectPath } from './safe-redirect';

describe('getSafeRedirectPath (open redirect protection)', () => {
  const fallback = '/dashboard';

  it.each([
    ['/files', '/files'],
    ['/users?page=2', '/users?page=2'],
    ['/en/files#top', '/en/files#top'],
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
    '',
    undefined,
    ['/files'],
  ])('rejects %j', (input) => {
    expect(getSafeRedirectPath(input, fallback)).toBe(fallback);
  });
});
