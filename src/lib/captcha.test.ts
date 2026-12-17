import { createHash, randomBytes } from 'node:crypto';
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { ClientError, http, toApiError } from './api';
import {
  type CaptchaChallenge,
  captchaHeaders,
  prefetchCaptcha,
  resetCaptchaForTests,
  solveChallenge,
  takeCaptchaToken,
  withCaptcha,
} from './captcha';

function makeChallenge(
  secret: number,
  overrides: Partial<CaptchaChallenge> = {},
): CaptchaChallenge {
  const salt = randomBytes(16).toString('hex');
  return {
    enabled: true,
    algorithm: 'SHA-256',
    salt,
    challenge: createHash('sha256').update(`${salt}${secret}`).digest('hex'),
    maxNumber: 5_000,
    expiresAt: Date.now() + 300_000,
    signature: 'f'.repeat(64),
    ...overrides,
  };
}

function respond(data: CaptchaChallenge): AxiosResponse {
  return {
    data: { success: true, data },
    status: 200,
    statusText: 'OK',
    headers: {},
    config: { headers: new AxiosHeaders() },
  };
}

function captchaError(code: string): AxiosError {
  return new AxiosError('400', 'ERR_BAD_REQUEST', undefined, undefined, {
    status: 400,
    statusText: 'Bad Request',
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: { success: false, error: { code, message: 'x' } },
  });
}

const spyOnGet = () => vi.spyOn(http, 'get');

describe('proof-of-work CAPTCHA', () => {
  let get: ReturnType<typeof spyOnGet>;

  beforeEach(() => {
    resetCaptchaForTests();
    get = spyOnGet();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('finds the secret number, also across batches and at the upper bound', async () => {
    for (const secret of [0, 1_234, 5_000]) {
      const { challenge, salt } = makeChallenge(secret);
      await expect(solveChallenge(challenge ?? '', salt ?? '', 5_000)).resolves.toBe(secret);
    }
  });

  it('rejects a challenge without a solution in range', async () => {
    const { challenge, salt } = makeChallenge(9_999);
    const failure = solveChallenge(challenge ?? '', salt ?? '', 100);

    await expect(failure).rejects.toBeInstanceOf(ClientError);
    await expect(failure).rejects.toMatchObject({ code: 'CAPTCHA_FAILED' });
  });

  it('reports a translatable error where WebCrypto is unavailable (plain http)', async () => {
    vi.stubGlobal('crypto', {});
    const error: unknown = await solveChallenge('ab', 'cd', 10).catch((caught: unknown) => caught);

    expect(toApiError(error)).toEqual({
      code: 'CAPTCHA_UNSUPPORTED',
      message: '',
      status: null,
      requestId: null,
      fieldErrors: [],
    });
  });

  it('builds the X-Captcha token from the solved challenge', async () => {
    const challenge = makeChallenge(42);
    get.mockResolvedValueOnce(respond(challenge));

    await expect(takeCaptchaToken()).resolves.toBe(
      `v1.${challenge.salt}.${challenge.expiresAt}.42.${challenge.signature}`,
    );
  });

  it('hands out each solution once: the prefetched one, then a new one', async () => {
    get
      .mockResolvedValueOnce(respond(makeChallenge(1)))
      .mockResolvedValueOnce(respond(makeChallenge(2)));
    prefetchCaptcha();
    prefetchCaptcha(); // already solving: no second request

    const first = await takeCaptchaToken();
    const second = await takeCaptchaToken();

    expect(get).toHaveBeenCalledTimes(2);
    expect(first).toMatch(/\.1\.f+$/);
    expect(second).toMatch(/\.2\.f+$/);
  });

  it('does not use a solution that is about to expire', async () => {
    get
      .mockResolvedValueOnce(respond(makeChallenge(1, { expiresAt: Date.now() + 1_000 })))
      .mockResolvedValueOnce(respond(makeChallenge(2)));

    await expect(takeCaptchaToken()).resolves.toMatch(/\.2\.f+$/);
  });

  it('returns no token while the backend has the CAPTCHA turned off', async () => {
    get.mockResolvedValueOnce(respond({ enabled: false }));

    await expect(takeCaptchaToken()).resolves.toBeNull();
    expect(captchaHeaders(null)).toEqual({});
    expect(captchaHeaders('v1.x')).toEqual({ headers: { 'x-captcha': 'v1.x' } });
  });

  it('retries once with a fresh solution when the backend refused it, then prefetches', async () => {
    get.mockImplementation(() => Promise.resolve(respond(makeChallenge(7))));
    const request = vi
      .fn<(payload: string, captcha: string | null) => Promise<string>>()
      .mockRejectedValueOnce(captchaError('CAPTCHA_INVALID'))
      .mockResolvedValueOnce('signed in');

    await expect(withCaptcha(request, 'payload')).resolves.toBe('signed in');
    expect(request).toHaveBeenCalledTimes(2);
    expect(request.mock.calls[1]?.[1]).toMatch(/^v1\./);
    await vi.waitFor(() => {
      expect(get).toHaveBeenCalledTimes(3); // 2 solutions + the prefetch of the next
    });
  });

  it('passes other errors through without retrying', async () => {
    get.mockImplementation(() => Promise.resolve(respond(makeChallenge(3))));
    const request = vi
      .fn<(payload: string, captcha: string | null) => Promise<string>>()
      .mockRejectedValue(captchaError('INVALID_CREDENTIALS'));

    await expect(withCaptcha(request, 'payload')).rejects.toBeInstanceOf(AxiosError);
    expect(request).toHaveBeenCalledTimes(1);
  });
});
