import 'server-only';
import { z } from '@/lib/zod';

/**
 * Server-only configuration, read at RUNTIME (the same Docker image can be promoted
 * from staging to production). Importing this file from a Client Component fails the
 * build thanks to `server-only`, so these values can never leak to the browser.
 */
const serverEnvSchema = z.object({
  BACKEND_INTERNAL_URL: z.url().default('http://localhost:4000'),
  BACKEND_PROXY_TIMEOUT_MS: z.coerce.number().int().positive().default(60_000),
  /** Number of reverse proxies / load balancers in front of Next.js (see getClientIp). */
  BFF_TRUSTED_PROXY_HOPS: z.coerce.number().int().min(1).max(5).default(1),
});

let cached: z.infer<typeof serverEnvSchema> | undefined;

export function getServerEnv(): z.infer<typeof serverEnvSchema> {
  if (!cached) {
    const parsed = serverEnvSchema.safeParse(process.env);
    if (!parsed.success) {
      throw new Error(
        `Invalid server environment configuration:\n${z.prettifyError(parsed.error)}`,
      );
    }
    cached = parsed.data;
  }
  return cached;
}
