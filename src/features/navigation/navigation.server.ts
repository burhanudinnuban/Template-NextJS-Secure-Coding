import 'server-only';
import { z } from '@/lib/zod';
import { getServerEnv } from '@/config/server-env';
import type { MenuNode } from './navigation.types';

const LOAD_TIMEOUT_MS = 3_000;

const menuNodeSchema: z.ZodType<MenuNode> = z.lazy(() =>
  z.object({
    id: z.string().max(64),
    code: z.string().max(50),
    labels: z.record(z.string().max(10), z.string().max(60)),
    path: z.string().max(500).nullable(),
    icon: z.string().max(30).nullable(),
    external: z.boolean(),
    children: z.array(menuNodeSchema).max(50),
  }),
);
const responseSchema = z.object({ data: z.array(menuNodeSchema).max(50) });

/**
 * Public menu for the website header, loaded on the server from the internal backend URL.
 * Returns `null` when the backend is unreachable so the page can still render a fallback.
 * The response is validated; links are validated again by `toNavigationItems()`.
 */
export async function getPublicMenu(locale: string): Promise<MenuNode[] | null> {
  const { BACKEND_INTERNAL_URL } = getServerEnv();
  try {
    const response = await fetch(new URL('/api/v1/menus/public', BACKEND_INTERNAL_URL), {
      headers: { Accept: 'application/json', 'x-lang': locale },
      cache: 'no-store',
      signal: AbortSignal.timeout(LOAD_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.warn(`Public menu unavailable (HTTP ${response.status})`);
      return null;
    }
    const parsed = responseSchema.safeParse(await response.json());
    if (!parsed.success) {
      console.warn('Public menu response has an unexpected shape');
      return null;
    }
    return parsed.data.data;
  } catch (error) {
    console.warn('Public menu unavailable', error instanceof Error ? error.name : 'unknown error');
    return null;
  }
}
