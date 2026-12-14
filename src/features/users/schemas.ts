import { z } from 'zod';
import { passwordPolicySchema, type ValidationTranslator } from '../auth/schemas';

export function createUserSchema(t: ValidationTranslator) {
  return z.object({
    email: z.email(t('email')).max(254, t('maxLength', { max: 254 })),
    fullName: z
      .string()
      .trim()
      .min(1, t('required'))
      .max(150, t('maxLength', { max: 150 })),
    password: passwordPolicySchema(t),
    role: z.enum(['admin', 'user']),
  });
}

export type CreateUserFormValues = z.infer<ReturnType<typeof createUserSchema>>;
