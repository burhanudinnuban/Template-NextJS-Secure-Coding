/**
 * The ONE entry point for zod: `import { z } from '@/lib/zod';` (enforced by ESLint).
 *
 * zod v4 can compile schemas with `new Function` (JIT). Our CSP has no 'unsafe-eval', so
 * zod would probe for it, fail silently and still make the browser report a CSP violation
 * on every page. `jitless` disables the probe; validation results are identical.
 */
import { z } from 'zod';

z.config({ jitless: true });

export { z };
