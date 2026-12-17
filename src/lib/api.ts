import axios, { type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config/env';

/**
 * Everything needed to talk to the backend, in one file:
 *   1. response/error types (mirror the backend envelope)
 *   2. `toApiError()` — turns anything thrown into a serializable `ApiError`
 *   3. `http` — the ONLY HTTP client (BFF proxy, session refresh) + envelope helpers
 */

// ======================= 1. Types =======================

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessBody<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
  requestId: string | null;
}

export interface FieldError {
  field: string;
  messages: string[];
}

export interface ApiErrorBody {
  success: false;
  error: { code: string; message: string; details?: unknown };
  requestId: string | null;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

/**
 * Serializable error stored in Redux state and shown in the UI.
 * `message` is already translated by the backend; it is empty for client-side
 * errors (network, timeout), which are translated with `useErrorMessage()`.
 */
export interface ApiError {
  code: string;
  message: string;
  status: number | null;
  requestId: string | null;
  fieldErrors: FieldError[];
}

// ======================= 2. Errors =======================

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    value.success === false &&
    'error' in value &&
    typeof value.error === 'object' &&
    value.error !== null
  );
}

function toFieldErrors(details: unknown): FieldError[] {
  if (!Array.isArray(details)) {
    return [];
  }
  return details.filter(
    (item): item is FieldError =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as FieldError).field === 'string' &&
      Array.isArray((item as FieldError).messages),
  );
}

/**
 * A failure detected in the browser itself, without an HTTP response (e.g. the CAPTCHA cannot
 * be computed). `code` is translated from the `errors` namespace by `useErrorMessage()`.
 */
export class ClientError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = 'ClientError';
  }
}

/** Converts anything thrown by the HTTP client into a predictable, serializable `ApiError`. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ClientError) {
    return { code: error.code, message: '', status: null, requestId: null, fieldErrors: [] };
  }
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (error.response && isApiErrorBody(body)) {
      return {
        code: body.error.code,
        message: body.error.message,
        status: error.response.status,
        requestId: body.requestId,
        fieldErrors: toFieldErrors(body.error.details),
      };
    }
    if (!error.response) {
      return {
        code: error.code === 'ECONNABORTED' ? 'TIMEOUT' : 'NETWORK_ERROR',
        message: '',
        status: null,
        requestId: null,
        fieldErrors: [],
      };
    }
    return {
      code: 'HTTP_ERROR',
      message: '',
      status: error.response.status,
      requestId: null,
      fieldErrors: [],
    };
  }
  return { code: 'UNKNOWN_ERROR', message: '', status: null, requestId: null, fieldErrors: [] };
}

// ======================= 3. HTTP client =======================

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
const AUTH_PATHS_WITHOUT_REFRESH = [
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
];

type Listener = () => void;
const sessionExpiredListeners = new Set<Listener>();

/** Subscribe to "session expired" (refresh failed). Returns an unsubscribe function. */
export function onSessionExpired(listener: Listener): () => void {
  sessionExpiredListeners.add(listener);
  return () => sessionExpiredListeners.delete(listener);
}

let refreshInFlight: Promise<void> | null = null;

/**
 * Browser tabs share the session cookies. Two tabs refreshing at the same moment would
 * send the same refresh token twice, which the backend treats as token theft (all sessions
 * revoked). A Web Lock serialises refreshes across tabs: the second tab waits and then
 * refreshes with the rotated cookie.
 */
function withCrossTabLock(task: () => Promise<void>): Promise<void> {
  if (typeof navigator !== 'undefined' && 'locks' in navigator) {
    return navigator.locks.request('auth-session-refresh', task);
  }
  return task();
}

function refreshSession(): Promise<void> {
  // Single flight: 10 parallel 401s in this tab trigger exactly one refresh call.
  refreshInFlight ??= withCrossTabLock(async () => {
    await http.post('/auth/refresh');
  }).finally(() => {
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

// ---------- Service availability ----------
/**
 * Errors that MAY mean the API is down: the BFF could not reach the backend (502/504), a
 * proxy answered 502–504 without our envelope, the backend is overloaded (503), or the
 * browser got no response at all. Feature-specific 503s (e.g. FILE_SCAN_UNAVAILABLE,
 * INTEGRATION_UNAVAILABLE) are NOT included: the rest of the API still works.
 * It is only a suspicion — `features/serviceStatus` confirms it with `GET /api/status`.
 */
const UNAVAILABLE_CODES = new Set([
  'BAD_GATEWAY',
  'GATEWAY_TIMEOUT',
  'SERVICE_UNAVAILABLE',
  'NETWORK_ERROR',
  'TIMEOUT',
]);
const UNAVAILABLE_STATUSES = new Set([502, 503, 504]);

export function isServiceUnavailable(error: ApiError): boolean {
  return (
    UNAVAILABLE_CODES.has(error.code) ||
    (error.code === 'HTTP_ERROR' && error.status !== null && UNAVAILABLE_STATUSES.has(error.status))
  );
}

const serviceUnavailableListeners = new Set<Listener>();

/** Subscribe to "a request failed in a way that suggests the API is down". */
export function onServiceUnavailable(listener: Listener): () => void {
  serviceUnavailableListeners.add(listener);
  return () => serviceUnavailableListeners.delete(listener);
}

http.interceptors.response.use(undefined, (error: unknown) => {
  // A request cancelled on purpose (navigation, saga cancelled) says nothing about the API.
  if (axios.isAxiosError(error) && !axios.isCancel(error)) {
    if (isServiceUnavailable(toApiError(error))) {
      serviceUnavailableListeners.forEach((listener) => listener());
    }
  }
  throw error;
});

// ---------- API versions ----------
const VERSION_SUFFIX = /\/v\d+$/;

/**
 * Base path of another API version, for an endpoint whose NEW version you want to use while
 * the rest of the app stays on the default version (NEXT_PUBLIC_API_BASE_PATH, e.g. /api/v1):
 *
 *   http.get(`/users/${id}`, { baseURL: apiVersionBase(2) })   // -> /api/v2/users/:id
 *
 * See the backend's docs/API-VERSIONING.md for when a new version is created.
 */
export function apiVersionBase(version: number): string {
  if (!Number.isInteger(version) || version < 1 || version > 99) {
    throw new Error(`Invalid API version: ${version}`);
  }
  if (!VERSION_SUFFIX.test(env.apiBasePath)) {
    throw new Error('NEXT_PUBLIC_API_BASE_PATH must end with /v<number>, e.g. /api/v1');
  }
  return env.apiBasePath.replace(VERSION_SUFFIX, `/v${version}`);
}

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
