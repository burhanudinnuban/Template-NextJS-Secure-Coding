import { isBackendUp } from '@/lib/backend-status';

/**
 * `GET /api/status` → `{ backend: "up" | "down" }` — used by the browser to tell "the API is
 * down" apart from an ordinary error (features/serviceStatus). Served by Next.js itself, so it
 * answers even while the backend is unreachable. Reveals nothing but up/down.
 */
export async function GET(): Promise<Response> {
  const up = await isBackendUp();
  return Response.json(
    { backend: up ? 'up' : 'down' },
    { headers: { 'cache-control': 'no-store' } },
  );
}
