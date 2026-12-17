import { type ApiSuccessBody, ClientError, http, toApiError, unwrap } from './api';

/**
 * Self-hosted proof-of-work CAPTCHA (no third-party script, no tracking, no puzzle).
 *
 * The backend sends a challenge: find n in [0, maxNumber] with SHA-256(salt + n) === challenge.
 * The browser finds it in the background (WebCrypto) while the user types, and the answer is
 * sent once in the `X-Captcha` header. Each answer works ONE time — `takeCaptchaToken` always
 * hands out a fresh one and starts solving the next.
 */

export const CAPTCHA_HEADER = 'x-captcha';

export interface CaptchaChallenge {
  enabled: boolean;
  algorithm?: 'SHA-256';
  challenge?: string;
  salt?: string;
  maxNumber?: number;
  /** Unix time in milliseconds. */
  expiresAt?: number;
  signature?: string;
}

interface Solved {
  /** `null`: the backend has the CAPTCHA turned off. */
  token: string | null;
  expiresAt: number;
}

/** Hashes computed concurrently per round (WebCrypto digests are asynchronous). */
const BATCH_SIZE = 1_000;
/** A solution this close to its expiry is not used (the request still has to travel). */
const EXPIRY_MARGIN_MS = 15_000;
const CAPTCHA_ERROR_CODES = new Set(['CAPTCHA_REQUIRED', 'CAPTCHA_INVALID']);

const encoder = new TextEncoder();

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function sameBytes(digest: ArrayBuffer, target: Uint8Array): boolean {
  const bytes = new Uint8Array(digest);
  return bytes.length === target.length && bytes.every((byte, i) => byte === target[i]);
}

/** Finds the secret number. Throws a `ClientError` when it cannot (no WebCrypto, bad challenge). */
export async function solveChallenge(
  challenge: string,
  salt: string,
  maxNumber: number,
): Promise<number> {
  // WebCrypto only exists in secure contexts (HTTPS or localhost).
  const subtle = (globalThis.crypto as Partial<Crypto> | undefined)?.subtle;
  if (!subtle) {
    throw new ClientError('CAPTCHA_UNSUPPORTED');
  }
  const target = hexToBytes(challenge);
  for (let start = 0; start <= maxNumber; start += BATCH_SIZE) {
    const count = Math.min(BATCH_SIZE, maxNumber + 1 - start);
    const digests = await Promise.all(
      Array.from({ length: count }, (_, i) =>
        subtle.digest('SHA-256', encoder.encode(`${salt}${start + i}`)),
      ),
    );
    const index = digests.findIndex((digest) => sameBytes(digest, target));
    if (index !== -1) {
      return start + index;
    }
  }
  throw new ClientError('CAPTCHA_FAILED');
}

async function fetchAndSolve(): Promise<Solved> {
  const data = await unwrap(http.get<ApiSuccessBody<CaptchaChallenge>>('/captcha'));
  const { enabled, challenge, salt, maxNumber, expiresAt, signature } = data;
  if (!enabled) {
    return { token: null, expiresAt: Number.POSITIVE_INFINITY };
  }
  if (!challenge || !salt || maxNumber === undefined || !expiresAt || !signature) {
    throw new ClientError('CAPTCHA_FAILED');
  }
  const number = await solveChallenge(challenge, salt, maxNumber);
  return { token: `v1.${salt}.${expiresAt}.${number}.${signature}`, expiresAt };
}

let next: Promise<Solved> | null = null;

/** Starts solving a challenge in the background (call when a protected form opens). */
export function prefetchCaptcha(): void {
  if (next) {
    return;
  }
  const pending = fetchAndSolve();
  next = pending;
  // A failed prefetch is forgotten; `takeCaptchaToken` then tries again and reports errors.
  pending.catch(() => {
    if (next === pending) {
      next = null;
    }
  });
}

/** A fresh, unused solution (or `null` when the CAPTCHA is off). */
export async function takeCaptchaToken(): Promise<string | null> {
  const pending = next ?? fetchAndSolve();
  next = null;
  let solved: Solved;
  try {
    solved = await pending;
  } catch {
    solved = await fetchAndSolve();
  }
  if (solved.expiresAt - EXPIRY_MARGIN_MS <= Date.now()) {
    solved = await fetchAndSolve();
  }
  return solved.token;
}

/** Test helper: forget any prefetched solution. */
export function resetCaptchaForTests(): void {
  next = null;
}

/**
 * Calls a CAPTCHA-protected endpoint: attaches a fresh solution, retries ONCE with a new one
 * if the backend refused it (expired while the page sat idle), then prefetches the next.
 */
export async function withCaptcha<TPayload, TResult>(
  request: (payload: TPayload, captcha: string | null) => Promise<TResult>,
  payload: TPayload,
): Promise<TResult> {
  try {
    try {
      return await request(payload, await takeCaptchaToken());
    } catch (error) {
      if (!CAPTCHA_ERROR_CODES.has(toApiError(error).code)) {
        throw error;
      }
      return await request(payload, await takeCaptchaToken());
    }
  } finally {
    prefetchCaptcha();
  }
}

/** Request config with the `X-Captcha` header (nothing when the CAPTCHA is off). */
export function captchaHeaders(captcha: string | null): { headers?: Record<string, string> } {
  return captcha ? { headers: { [CAPTCHA_HEADER]: captcha } } : {};
}
