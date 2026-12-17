import { AxiosError, CanceledError, type InternalAxiosRequestConfig } from 'axios';
import {
  type ApiError,
  apiVersionBase,
  http,
  isServiceUnavailable,
  onServiceUnavailable,
} from './api';

describe('apiVersionBase', () => {
  it('swaps the version of the default base path', () => {
    expect(apiVersionBase(2)).toBe('/api/v2');
    expect(apiVersionBase(1)).toBe('/api/v1');
  });

  it.each([0, -1, 1.5, 100])('rejects invalid version %s', (version) => {
    expect(() => apiVersionBase(version)).toThrow('Invalid API version');
  });
});

describe('service availability', () => {
  const apiError = (code: string, status: number | null = null): ApiError => ({
    code,
    message: '',
    status,
    requestId: null,
    fieldErrors: [],
  });

  it.each([
    ['BAD_GATEWAY', 502],
    ['GATEWAY_TIMEOUT', 504],
    ['SERVICE_UNAVAILABLE', 503],
    ['NETWORK_ERROR', null],
    ['TIMEOUT', null],
    ['HTTP_ERROR', 503],
  ])('suspects an outage on %s', (code, status) => {
    expect(isServiceUnavailable(apiError(code, status))).toBe(true);
  });

  it.each([
    ['FILE_SCAN_UNAVAILABLE', 503],
    ['INTEGRATION_UNAVAILABLE', 503],
    ['HTTP_ERROR', 500],
    ['FORBIDDEN', 403],
  ])('does not treat %s (%s) as an outage — the rest of the API works', (code, status) => {
    expect(isServiceUnavailable(apiError(code, status))).toBe(false);
  });

  describe('HTTP client', () => {
    const respondWith = (status: number, data: unknown) => (config: InternalAxiosRequestConfig) =>
      Promise.reject(
        new AxiosError('failed', 'ERR_BAD_RESPONSE', config, null, {
          status,
          statusText: '',
          headers: {},
          config,
          data,
        }),
      );

    it('notifies listeners when the BFF cannot reach the backend', async () => {
      const listener = vi.fn();
      const unsubscribe = onServiceUnavailable(listener);
      const body = { success: false, error: { code: 'BAD_GATEWAY', message: '' }, requestId: null };

      await expect(http.get('/users', { adapter: respondWith(502, body) })).rejects.toThrow();

      expect(listener).toHaveBeenCalledTimes(1);
      unsubscribe();
    });

    it('stays quiet for a feature-specific 503 and for cancelled requests', async () => {
      const listener = vi.fn();
      const unsubscribe = onServiceUnavailable(listener);
      const body = {
        success: false,
        error: { code: 'FILE_SCAN_UNAVAILABLE', message: 'x' },
        requestId: null,
      };

      await expect(
        http.post('/files', null, { adapter: respondWith(503, body) }),
      ).rejects.toThrow();
      await expect(
        http.get('/users', {
          adapter: (config) => Promise.reject(new CanceledError(undefined, undefined, config)),
        }),
      ).rejects.toThrow();

      expect(listener).not.toHaveBeenCalled();
      unsubscribe();
    });
  });
});
