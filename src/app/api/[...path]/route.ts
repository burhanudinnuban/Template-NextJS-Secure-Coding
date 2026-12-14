import type { NextRequest } from 'next/server';
import { proxyToBackend } from '@/lib/bff/backend-proxy';

/** Forwards `/api/*` to the backend (see `src/lib/bff/backend-proxy.ts`). */
async function handler(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const { path } = await context.params;
  return proxyToBackend(request, path);
}

export { handler as DELETE, handler as GET, handler as PATCH, handler as POST, handler as PUT };
