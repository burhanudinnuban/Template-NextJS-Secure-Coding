import { z } from '@/lib/zod';
import type { ValidationTranslator } from '../auth/auth.schemas';

/** kebab-case, same rule as the backend (`ROLE_CODE_PATTERN`). */
export const CODE_PATTERN = /^[a-z](?:[a-z0-9]|-(?=[a-z0-9]))*$/;

export function createRoleSchema(t: ValidationTranslator) {
  return z.object({
    code: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, t('required'))
      .max(50, t('maxLength', { max: 50 }))
      .regex(CODE_PATTERN, t('kebabCase')),
    name: z
      .string()
      .trim()
      .min(1, t('required'))
      .max(100, t('maxLength', { max: 100 })),
    description: z
      .string()
      .trim()
      .max(255, t('maxLength', { max: 255 })),
    permissions: z.array(z.string()).max(200),
    mfaRequired: z.boolean(),
  });
}

export type RoleFormValues = z.infer<ReturnType<typeof createRoleSchema>>;
