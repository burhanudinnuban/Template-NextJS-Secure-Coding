/**
 * `GET /api/status` is answered by the Next.js server itself (app/api/status/route.ts), so it
 * works while the backend is down. Plain `fetch` on purpose: the shared HTTP client would
 * report its own failures as "service unavailable" again.
 */
export const serviceStatusApi = {
  isBackendUp: async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/status', {
        cache: 'no-store',
        credentials: 'omit',
        signal: AbortSignal.timeout(8_000),
      });
      if (!response.ok) {
        return false;
      }
      const body: unknown = await response.json();
      return (
        typeof body === 'object' && body !== null && 'backend' in body && body.backend === 'up'
      );
    } catch {
      return false;
    }
  },
};
