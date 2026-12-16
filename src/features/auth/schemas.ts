import { z } from '@/lib/zod';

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
      error: t('passwordMismatch'),
    });
}

export function createForgotPasswordSchema(t: ValidationTranslator) {
  return z.object({
    email: z.email(t('email')).max(254, t('maxLength', { max: 254 })),
  });
}

export function createResetPasswordSchema(t: ValidationTranslator) {
  return z
    .object({
      newPassword: passwordPolicySchema(t),
      confirmPassword: z.string().min(1, t('required')),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      path: ['confirmPassword'],
      error: t('passwordMismatch'),
    });
}

export function createProfileSchema(
  t: ValidationTranslator,
  languages: readonly [string, ...string[]],
) {
  return z.object({
    fullName: z
      .string()
      .trim()
      .min(1, t('required'))
      .max(150, t('maxLength', { max: 150 })),
    preferredLanguage: z.enum(languages),
  });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type ChangePasswordFormValues = z.infer<ReturnType<typeof createChangePasswordSchema>>;
export type ForgotPasswordFormValues = z.infer<ReturnType<typeof createForgotPasswordSchema>>;
export type ResetPasswordFormValues = z.infer<ReturnType<typeof createResetPasswordSchema>>;
export type ProfileFormValues = z.infer<ReturnType<typeof createProfileSchema>>;

// ---------- Two-factor authentication ----------

const TOTP_CODE = /^\d{6}$/;
/** `ABCDE-FGHIJ` (base32, the dash and the case are optional). */
const RECOVERY_CODE = /^[A-Za-z2-7]{5}-?[A-Za-z2-7]{5}$/;

/** Spaces are allowed while typing (`123 456`) and removed before sending. */
function mfaCodeSchema(t: ValidationTranslator, allowRecoveryCode: boolean) {
  return z
    .string()
    .transform((value) => value.replace(/\s/g, ''))
    .refine(
      (value) => TOTP_CODE.test(value) || (allowRecoveryCode && RECOVERY_CODE.test(value)),
      t(allowRecoveryCode ? 'mfaCodeOrRecovery' : 'mfaCode'),
    );
}

/** Second sign-in step: either a code from the app or a recovery code. */
export function createMfaLoginSchema(t: ValidationTranslator, recoveryCode: boolean) {
  return z.object({
    code: recoveryCode
      ? z
          .string()
          .transform((value) => value.replace(/\s/g, ''))
          .refine((value) => RECOVERY_CODE.test(value), t('recoveryCode'))
      : mfaCodeSchema(t, false),
  });
}

/** Changing MFA needs the password and a code (enabling: a code from the app only). */
export function createConfirmMfaSchema(t: ValidationTranslator, allowRecoveryCode: boolean) {
  return z.object({
    code: mfaCodeSchema(t, allowRecoveryCode),
    currentPassword: z
      .string()
      .min(1, t('required'))
      .max(PASSWORD_MAX_LENGTH, t('maxLength', { max: PASSWORD_MAX_LENGTH })),
  });
}

export type MfaLoginFormInput = z.input<ReturnType<typeof createMfaLoginSchema>>;
export type MfaLoginFormValues = z.output<ReturnType<typeof createMfaLoginSchema>>;
export type ConfirmMfaFormInput = z.input<ReturnType<typeof createConfirmMfaSchema>>;
export type ConfirmMfaFormValues = z.output<ReturnType<typeof createConfirmMfaSchema>>;
