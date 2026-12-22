import { z } from '@/lib/zod';
import { passwordPolicySchema, type ValidationTranslator } from '../auth/auth.schemas';

/** Same limit as the backend (`MAX_ROLES_PER_USER`). */
export const MAX_ROLES_PER_USER = 10;

const fullName = (t: ValidationTranslator) =>
  z
    .string()
    .trim()
    .min(1, t('required'))
    .max(150, t('maxLength', { max: 150 }));

export function createUserSchema(t: ValidationTranslator) {
  return z.object({
    email: z.email(t('email')).max(254, t('maxLength', { max: 254 })),
    fullName: fullName(t),
    password: passwordPolicySchema(t),
    // Empty = the backend gives the default role.
    roleIds: z
      .array(z.string())
      .max(MAX_ROLES_PER_USER, t('maxItems', { max: MAX_ROLES_PER_USER })),
  });
}

export function editUserSchema(t: ValidationTranslator) {
  return z.object({
    fullName: fullName(t),
    roleIds: z
      .array(z.string())
      .min(1, t('minItems', { min: 1 }))
      .max(MAX_ROLES_PER_USER, t('maxItems', { max: MAX_ROLES_PER_USER })),
    isActive: z.boolean(),
  });
}

export type CreateUserFormValues = z.infer<ReturnType<typeof createUserSchema>>;
export type EditUserFormValues = z.infer<ReturnType<typeof editUserSchema>>;
