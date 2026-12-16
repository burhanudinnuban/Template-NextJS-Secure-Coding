import { z } from '@/lib/zod';

/**
 * Public configuration (available in the browser).
 *
 * NEXT_PUBLIC_* values are inlined at build time, so each variable must be referenced
 * explicitly (`process.env.NEXT_PUBLIC_X`) — do not iterate over `process.env`.
 * NEVER put secrets here.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default('Secure App'),
  NEXT_PUBLIC_API_BASE_PATH: z
    .string()
    .regex(/^\/[a-z0-9/_-]*$/i, 'must be a same-origin path such as /api/v1')
    .default('/api/v1'),
  NEXT_PUBLIC_MAX_UPLOAD_MB: z.coerce.number().positive().max(100).default(10),
  NEXT_PUBLIC_ALLOWED_UPLOAD_TYPES: z
    .string()
    .default('image/png,image/jpeg,image/webp,application/pdf')
    .transform((value) =>
      value
        .split(',')
        .map((type) => type.trim())
        .filter(Boolean),
    ),
});

const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_API_BASE_PATH: process.env.NEXT_PUBLIC_API_BASE_PATH,
  NEXT_PUBLIC_MAX_UPLOAD_MB: process.env.NEXT_PUBLIC_MAX_UPLOAD_MB,
  NEXT_PUBLIC_ALLOWED_UPLOAD_TYPES: process.env.NEXT_PUBLIC_ALLOWED_UPLOAD_TYPES,
});

if (!parsed.success) {
  throw new Error(`Invalid public environment configuration:\n${z.prettifyError(parsed.error)}`);
}

export const env = {
  appName: parsed.data.NEXT_PUBLIC_APP_NAME,
  apiBasePath: parsed.data.NEXT_PUBLIC_API_BASE_PATH,
  maxUploadBytes: Math.floor(parsed.data.NEXT_PUBLIC_MAX_UPLOAD_MB * 1024 * 1024),
  allowedUploadTypes: parsed.data.NEXT_PUBLIC_ALLOWED_UPLOAD_TYPES,
} as const;
