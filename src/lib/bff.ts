import 'server-only';
import type { NextRequest } from 'next/server';
import { getServerEnv } from '@/config/server-env';

/**
 * BFF (Backend-for-Frontend) proxy: the browser only talks to this Next.js origin;
 * `/api/*` is forwarded to the backend over the internal network.
 *
 * Benefits:
 *  - Cookies are first-party (same origin) and the backend does not need to be public.
 *  - No CORS configuration needed in the browser.
 *  - Only allow-listed headers are forwarded in both directions.
 *  - The backend URL is read at runtime (same image for every environment).
 */

/** Request headers forwarded to the backend. Anything else is dropped. */
const FORWARDED_REQUEST_HEADERS = [
  'accept',
  'accept-language',
  'authorization',
  'content-type',
  'cookie',
  'idempotency-key',
  'user-agent',
  'x-lang',
  'x-request-id',
  // Proof-of-work CAPTCHA solution (lib/captcha.ts).
  'x-captcha',
  // Needed by the backend's CSRF protection (Fetch Metadata / Origin check).
  'origin',
  'sec-fetch-site',
  'sec-fetch-mode',
  'sec-fetch-dest',
] as const;

/** Response headers returned to the browser (Set-Cookie is handled separately). */
const FORWARDED_RESPONSE_HEADERS = [
  'cache-control',
  'content-disposition',
  'content-type',
  'retry-after',
  'x-request-id',
  // API versioning: set on deprecated endpoints (visible in the browser's DevTools).
  'deprecation',
  'sunset',
  'link',
] as const;

export function pickHeaders(source: Headers, allowed: readonly string[]): Headers {
  const result = new Headers();
  for (const name of allowed) {
    const value = source.get(name);
    if (value !== null) {
      result.set(name, value);
    }
  }
  return result;
}

const IP_PATTERN = /^[0-9a-f:.]{2,45}$/i;

/**
 * Client IP for the backend (rate limiting, audit log).
 *
 * `X-Forwarded-For` can be forged by the client, so only the entry added by the nearest
 * trusted proxy is used: with `trustedHops = 1` (one load balancer / reverse proxy in front
 * of Next.js that appends the client address) that is the LAST entry.
 *
 * DEPLOYMENT REQUIREMENT: Next.js must run behind a reverse proxy that sets/appends
 * X-Forwarded-For. Next.js only fills the header itself when it is MISSING, so if Next.js is
 * exposed directly, a client could choose its own IP (bypassing per-IP rate limits and the
 * backend's IP allow-list).
 */
export function getClientIp(headers: Headers, trustedHops: number): string | null {
  const chain = (headers.get('x-forwarded-for') ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  const candidate = chain[Math.max(0, chain.length - Math.max(1, trustedHops))];
  return candidate && IP_PATTERN.test(candidate) ? candidate : null;
}

/**
 * Backend paths that are NOT exposed to browsers. Health checks are for the orchestrator on
 * the internal network; each readiness call pings the database, Redis and storage.
 */
const INTERNAL_ONLY_PREFIXES = ['health'];

/** Builds the backend URL. Rejects dot segments so the path cannot escape `/api`. */
export function buildBackendUrl(baseUrl: string, segments: string[], search: string): URL | null {
  if (segments.length === 0 || segments.some((s) => s === '' || s === '.' || s === '..')) {
    return null;
  }
  if (INTERNAL_ONLY_PREFIXES.includes(segments[0]?.toLowerCase() ?? '')) {
    return null;
  }
  const path = segments.map((segment) => encodeURIComponent(segment)).join('/');
  return new URL(`/api/${path}${search}`, baseUrl);
}

function errorResponse(status: number, code: string): Response {
  return Response.json(
    { success: false, error: { code, message: '' }, requestId: null },
    { status, headers: { 'cache-control': 'no-store' } },
  );
}

export async function proxyToBackend(request: NextRequest, segments: string[]): Promise<Response> {
  const { BACKEND_INTERNAL_URL, BACKEND_PROXY_TIMEOUT_MS, BFF_TRUSTED_PROXY_HOPS } = getServerEnv();
  const target = buildBackendUrl(BACKEND_INTERNAL_URL, segments, request.nextUrl.search);
  if (!target) {
    return errorResponse(404, 'NOT_FOUND');
  }

  const clientIp = getClientIp(request.headers, BFF_TRUSTED_PROXY_HOPS);
  if (!clientIp) {
    // Fail closed: without a client address the backend would see this server's own address,
    // which must be allow-listed for server-side rendering — bypassing the backend's IP
    // allow-list and per-IP rate limits.
    return errorResponse(403, 'IP_NOT_ALLOWED');
  }
  const headers = pickHeaders(request.headers, FORWARDED_REQUEST_HEADERS);
  headers.set('x-forwarded-for', clientIp);

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  const init: RequestInit & { duplex?: 'half' } = {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    duplex: hasBody ? 'half' : undefined, // stream uploads instead of buffering them
    redirect: 'manual',
    cache: 'no-store',
    signal: AbortSignal.any([request.signal, AbortSignal.timeout(BACKEND_PROXY_TIMEOUT_MS)]),
  };

  try {
    const upstream = await fetch(target, init);
    const responseHeaders = pickHeaders(upstream.headers, FORWARDED_RESPONSE_HEADERS);
    // The body is already decoded by fetch, so only forward the length when not compressed.
    const length = upstream.headers.get('content-length');
    if (length && !upstream.headers.get('content-encoding')) {
      responseHeaders.set('content-length', length);
    }
    for (const cookie of upstream.headers.getSetCookie()) {
      responseHeaders.append('set-cookie', cookie);
    }
    const body = upstream.status === 204 || upstream.status === 304 ? null : upstream.body;
    return new Response(body, { status: upstream.status, headers: responseHeaders });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === 'TimeoutError';
    return errorResponse(timedOut ? 504 : 502, timedOut ? 'GATEWAY_TIMEOUT' : 'BAD_GATEWAY');
  }
}
