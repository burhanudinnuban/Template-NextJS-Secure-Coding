import 'server-only';
import { getServerEnv } from '@/config/server-env';

/** How long one result is reused: thousands of open tabs polling cost one backend call. */
const CACHE_MS = 3_000;
const PROBE_TIMEOUT_MS = 3_000;

let cached: { up: boolean; at: number } | null = null;
let inFlight: Promise<boolean> | null = null;

async function probe(): Promise<boolean> {
  const { BACKEND_INTERNAL_URL } = getServerEnv();
  try {
    // Liveness only: "is the API process reachable". It touches no database, so it is cheap
    // and cannot be used to load the backend's dependencies.
    const response = await fetch(new URL('/api/health/live', BACKEND_INTERNAL_URL), {
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Whether the backend is reachable from this server (see `app/api/status/route.ts`).
 * Results are cached briefly and concurrent callers share one probe.
 */
export async function isBackendUp(now: number = Date.now()): Promise<boolean> {
  if (cached && now - cached.at < CACHE_MS) {
    return cached.up;
  }
  inFlight ??= probe()
    .then((up) => {
      cached = { up, at: Date.now() };
      return up;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

/** Test helper. */
export function resetBackendStatusCache(): void {
  cached = null;
  inFlight = null;
}
