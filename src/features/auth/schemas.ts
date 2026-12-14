import { z } from 'zod';

/** Translation function for the `validation` namespace. */
export type ValidationTranslator = (
  key: string,
  values?: Record<string, string | number>,
) => string;

/** Same password policy as the backend (the backend remains the source of truth). */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export function passwordPolicySchema(t: ValidationTranslator) {
  return z
    .string()
    .min(PASSWORD_MIN_LENGTH, t('passwordPolicy'))
    .max(PASSWORD_MAX_LENGTH, t('maxLength', { max: PASSWORD_MAX_LENGTH }))
    .regex(/[a-z]/, t('passwordPolicy'))
    .regex(/[A-Z]/, t('passwordPolicy'))
    .regex(/\d/, t('passwordPolicy'))
    .regex(/[^A-Za-z0-9]/, t('passwordPolicy'));
}

export function createLoginSchema(t: ValidationTranslator) {
  return z.object({
    email: z.email(t('email')).max(254, t('maxLength', { max: 254 })),
    password: z
      .string()
      .min(1, t('required'))
      .max(PASSWORD_MAX_LENGTH, t('maxLength', { max: PASSWORD_MAX_LENGTH })),
  });
}

export function createChangePasswordSchema(t: ValidationTranslator) {
  return z
    .object({
      currentPassword: z.string().min(1, t('required')).max(PASSWORD_MAX_LENGTH),
      newPassword: passwordPolicySchema(t),
      confirmPassword: z.string().min(1, t('required')),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      path: ['confirmPassword'],
      message: t('passwordMismatch'),
    });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type ChangePasswordFormValues = z.infer<ReturnType<typeof createChangePasswordSchema>>;
