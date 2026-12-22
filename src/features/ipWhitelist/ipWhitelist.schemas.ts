import { z } from '@/lib/zod';
import type { ValidationTranslator } from '../auth/auth.schemas';
import { isIpNetwork, MAX_NETWORK_LENGTH } from './ip-network';

/** Same limits as the backend DTO. */
export const LABEL_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 255;

export function ipWhitelistSchema(t: ValidationTranslator) {
  return z.object({
    cidr: z
      .string()
      .trim()
      .min(1, t('required'))
      .max(MAX_NETWORK_LENGTH, t('maxLength', { max: MAX_NETWORK_LENGTH }))
      .refine(isIpNetwork, t('ipNetwork')),
    label: z
      .string()
      .trim()
      .min(1, t('required'))
      .max(LABEL_MAX_LENGTH, t('maxLength', { max: LABEL_MAX_LENGTH })),
    description: z
      .string()
      .trim()
      .max(DESCRIPTION_MAX_LENGTH, t('maxLength', { max: DESCRIPTION_MAX_LENGTH })),
    /** `datetime-local` value (browser time zone), '' = no expiry. */
    expiresAt: z
      .string()
      .refine((value) => value === '' || new Date(value).getTime() > Date.now(), t('futureDate')),
    isActive: z.boolean(),
  });
}

export type IpWhitelistFormValues = z.infer<ReturnType<typeof ipWhitelistSchema>>;

/** ISO string -> `YYYY-MM-DDTHH:mm` in the browser's time zone (for `datetime-local`). */
export function toLocalInputValue(iso: string | null): string {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

/** Form values -> API payload (empty strings become null, local time becomes ISO/UTC). */
export function toPayload(values: IpWhitelistFormValues) {
  return {
    cidr: values.cidr,
    label: values.label,
    description: values.description || null,
    isActive: values.isActive,
    expiresAt: values.expiresAt ? new Date(values.expiresAt).toISOString() : null,
  };
}
