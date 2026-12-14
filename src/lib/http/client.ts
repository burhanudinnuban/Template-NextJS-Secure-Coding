import axios, { type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config/env';
import type { ApiSuccessBody, Paginated } from './types';

/**
 * The ONLY HTTP client for calling the backend.
 *
 *  - Same-origin requests to the BFF proxy (`/api/v1/...`): the browser sends the
 *    HttpOnly session cookies automatically; JavaScript never sees the tokens.
 *  - `allowAbsoluteUrls: false`: a URL coming from user input can never make the client
 *    call another host (and leak cookies/headers).
 *  - Sends the current UI language so backend messages come back translated.
 *  - On 401 it refreshes the session ONCE (shared by concurrent requests) and retries.
 */
export const http = axios.create({
  baseURL: env.apiBasePath,
  withCredentials: true,
  withXSRFToken: false,
  allowAbsoluteUrls: false,
  timeout: 30_000,
  headers: { Accept: 'application/json' },
});

http.interceptors.request.use((config) => {
  if (typeof document !== 'undefined' && document.documentElement.lang) {
    config.headers.set('x-lang', document.documentElement.lang);
  }
  return config;
});

// ---------- Session refresh ----------
const AUTH_PATHS_WITHOUT_REFRESH = ['/auth/login', '/auth/refresh', '/auth/logout'];

type Listener = () => void;
const sessionExpiredListeners = new Set<Listener>();

/** Subscribe to "session expired" (refresh failed). Returns an unsubscribe function. */
export function onSessionExpired(listener: Listener): () => void {
  sessionExpiredListeners.add(listener);
  return () => sessionExpiredListeners.delete(listener);
}

let refreshInFlight: Promise<void> | null = null;

function refreshSession(): Promise<void> {
  // Single flight: 10 parallel 401s trigger exactly one refresh call.
  refreshInFlight ??= http
    .post('/auth/refresh')
    .then(() => undefined)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
}

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

http.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) {
    throw error;
  }
  const config = error.config as RetriableRequestConfig;
  const isAuthPath = AUTH_PATHS_WITHOUT_REFRESH.some((path) => config.url?.startsWith(path));
  if (config._retried || isAuthPath) {
    throw error;
  }

  config._retried = true;
  try {
    await refreshSession();
  } catch {
    sessionExpiredListeners.forEach((listener) => listener());
    throw error;
  }
  return http.request(config);
});

// ---------- Envelope helpers ----------
/** `{ success, data }` -> `data` */
export async function unwrap<T>(request: Promise<AxiosResponse<ApiSuccessBody<T>>>): Promise<T> {
  const response = await request;
  return response.data.data;
}

/** `{ success, data: [], meta }` -> `{ items, meta }` */
export async function unwrapPaginated<T>(
  request: Promise<AxiosResponse<ApiSuccessBody<T[]>>>,
): Promise<Paginated<T>> {
  const response = await request;
  const { data, meta } = response.data;
  return {
    items: data,
    meta: meta ?? { page: 1, limit: data.length, total: data.length, totalPages: 1 },
  };
}
