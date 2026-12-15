import createIntlMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import {
  GUEST_ONLY_ROUTES,
  PROTECTED_ROUTE_PREFIXES,
  ROUTES,
  SESSION_HINT_COOKIES,
} from './config/routes';
import { routing } from './i18n/routing';
import { buildContentSecurityPolicy, generateNonce } from './lib/security/csp';

const handleI18nRouting = createIntlMiddleware(routing);

/**
 * Runs before every page request:
 *  1. Generates a per-request CSP nonce (strict Content-Security-Policy).
 *  2. Redirects to the login page when there is no session (UX only — the backend is the
 *     real gatekeeper for every API call).
 *  3. Handles language routing (/id/..., /en/...).
 */
export default function proxy(request: NextRequest): NextResponse {
  const nonce = generateNonce();
  const isHttps =
    request.nextUrl.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https';
  const csp = buildContentSecurityPolicy({
    nonce,
    isDevelopment: process.env.NODE_ENV === 'development',
    upgradeInsecureRequests: isHttps,
  });

  const redirect = getAuthRedirect(request);
  if (redirect) {
    const response = NextResponse.redirect(redirect);
    response.headers.set('Content-Security-Policy', csp);
    return response;
  }

  // Next.js reads the nonce from the request's CSP header and adds it to its own scripts.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = handleI18nRouting(new NextRequest(request, { headers: requestHeaders }));
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

function getAuthRedirect(request: NextRequest): URL | null {
  const [, maybeLocale, ...rest] = request.nextUrl.pathname.split('/');
  const locale = routing.locales.find((item) => item === maybeLocale);
  if (!locale) {
    return null; // next-intl will first redirect to a localized URL
  }

  const path = `/${rest.join('/')}`;
  const hasSession = SESSION_HINT_COOKIES.some((name) => request.cookies.has(name));
  const matches = (prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

  if (!hasSession && PROTECTED_ROUTE_PREFIXES.some(matches)) {
    const url = new URL(`/${locale}${ROUTES.login}`, request.url);
    url.searchParams.set('next', `${request.nextUrl.pathname}${request.nextUrl.search}`);
    return url;
  }
  if (hasSession && GUEST_ONLY_ROUTES.some(matches)) {
    return new URL(`/${locale}${ROUTES.dashboard}`, request.url);
  }
  return null;
}

export const config = {
  // Everything except the API proxy, Next.js internals and static files.
  matcher: [
    {
      source: '/((?!api|healthz|_next/static|_next/image|favicon.ico|.*\\..*).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
