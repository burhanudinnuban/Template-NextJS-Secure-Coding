import { isBackendUp, resetBackendStatusCache } from './backend-status';

describe('isBackendUp (GET /api/status)', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    resetBackendStatusCache();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('asks the backend liveness endpoint (never readiness, never a proxied path)', async () => {
    fetchMock.mockResolvedValue(new Response('{"status":"ok"}', { status: 200 }));

    await expect(isBackendUp()).resolves.toBe(true);

    expect(fetchMock.mock.calls[0]?.[0]).toEqual(new URL('http://localhost:4000/api/health/live'));
  });

  it('reports "down" when the backend is unreachable or unhealthy', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('fetch failed'));
    await expect(isBackendUp()).resolves.toBe(false);

    resetBackendStatusCache();
    fetchMock.mockResolvedValueOnce(new Response('', { status: 503 }));
    await expect(isBackendUp()).resolves.toBe(false);
  });

  it('shares one probe between concurrent callers and caches the answer briefly', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }));

    await Promise.all([isBackendUp(), isBackendUp(), isBackendUp()]);
    await isBackendUp();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await isBackendUp(Date.now() + 10_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
