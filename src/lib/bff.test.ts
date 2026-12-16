import { NextRequest } from 'next/server';
import { buildBackendUrl, getClientIp, pickHeaders, proxyToBackend } from './bff';

describe('getClientIp (X-Forwarded-For spoofing protection)', () => {
  const headers = (xff: string) => new Headers({ 'x-forwarded-for': xff });

  it('uses the address added by the nearest trusted proxy, not the client-supplied ones', () => {
    // Client sent "1.1.1.1"; the load balancer appended the real address 203.0.113.9.
    expect(getClientIp(headers('1.1.1.1, 203.0.113.9'), 1)).toBe('203.0.113.9');
    expect(getClientIp(headers('1.1.1.1, 203.0.113.9, 10.0.0.2'), 2)).toBe('203.0.113.9');
  });

  it('rejects values that are not IP addresses (header injection)', () => {
    expect(getClientIp(headers('<script>'), 1)).toBeNull();
    expect(getClientIp(new Headers(), 1)).toBeNull();
  });
});

describe('BFF proxy helpers', () => {
  it('builds the backend URL and encodes every path segment', () => {
    const url = buildBackendUrl('http://backend:4000', ['v1', 'files', 'a b'], '?page=2');
    expect(url?.toString()).toBe('http://backend:4000/api/v1/files/a%20b?page=2');
  });

  it('does not expose internal-only endpoints (health checks) to browsers', () => {
    expect(buildBackendUrl('http://backend:4000', ['health', 'ready'], '')).toBeNull();
    expect(buildBackendUrl('http://backend:4000', ['HEALTH', 'live'], '')).toBeNull();
  });

  it('rejects dot segments (path traversal)', () => {
    expect(buildBackendUrl('http://backend:4000', ['v1', '..', 'admin'], '')).toBeNull();
    expect(buildBackendUrl('http://backend:4000', [], '')).toBeNull();
  });

  it('keeps a segment containing an encoded slash inside the API path', () => {
    const url = buildBackendUrl('http://backend:4000', ['v1', '../../etc'], '');
    expect(url?.pathname).toBe('/api/v1/..%2F..%2Fetc');
  });

  it('forwards only allow-listed headers', () => {
    const source = new Headers({ cookie: 'a=1', host: 'evil', 'x-custom': 'x', accept: 'json' });
    const result = pickHeaders(source, ['cookie', 'accept']);

    expect(result.get('cookie')).toBe('a=1');
    expect(result.get('accept')).toBe('json');
    expect(result.has('host')).toBe(false);
    expect(result.has('x-custom')).toBe(false);
  });
});

describe('proxyToBackend', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const request = (headers: Record<string, string>) =>
    new NextRequest('http://localhost:3000/api/v1/users', { headers });

  it('forwards exactly one client address, taken from the nearest trusted proxy', async () => {
    const response = await proxyToBackend(
      request({
        'x-forwarded-for': '1.1.1.1, 203.0.113.9',
        'x-custom': 'dropped',
        'x-captcha': 'v1.solution',
      }),
      ['v1', 'users'],
    );

    expect(response.status).toBe(204);
    const init = fetchMock.mock.calls[0]?.[1];
    const sent = new Headers(init?.headers);
    expect(sent.get('x-forwarded-for')).toBe('203.0.113.9');
    expect(sent.get('x-custom')).toBeNull();
    expect(sent.get('x-captcha')).toBe('v1.solution');
  });

  it('fails closed when the client address is unknown (never sends the request as itself)', async () => {
    const missing = await proxyToBackend(request({}), ['v1', 'users']);
    const forged = await proxyToBackend(request({ 'x-forwarded-for': 'not-an-ip' }), [
      'v1',
      'users',
    ]);

    expect(missing.status).toBe(403);
    expect(forged.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
    await expect(missing.json()).resolves.toMatchObject({ error: { code: 'IP_NOT_ALLOWED' } });
  });
});
