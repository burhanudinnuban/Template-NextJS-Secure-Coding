import { z } from '@/lib/zod';
import { MENU_ICON_NAMES } from '@/components/atoms';
import { isSafeMenuHref } from '@/lib/safe-url';
import type { ValidationTranslator } from '../auth/auth.schemas';
import { CODE_PATTERN } from '../roles/roles.schemas';

const LABEL_MAX = 60;

export function createMenuSchema(t: ValidationTranslator) {
  const label = z
    .string()
    .trim()
    .min(1, t('required'))
    .max(LABEL_MAX, t('maxLength', { max: LABEL_MAX }));
  return z.object({
    code: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, t('required'))
      .max(50, t('maxLength', { max: 50 }))
      .regex(CODE_PATTERN, t('kebabCase')),
    area: z.enum(['public', 'dashboard']),
    parentId: z.string(),
    labelId: label,
    labelEn: label,
    // Same rule as the backend: internal kebab-case path or https:// URL.
    path: z
      .string()
      .trim()
      .refine((value) => value === '' || isSafeMenuHref(value), t('menuPath')),
    icon: z.union([z.literal(''), z.enum(MENU_ICON_NAMES)]),
    sortOrder: z
      .number(t('required'))
      .int()
      .min(0, t('min', { min: 0 }))
      .max(9999, t('max', { max: 9999 })),
    isActive: z.boolean(),
    visibleToAll: z.boolean(),
    roleIds: z.array(z.string()).max(50),
    requiredPermission: z.string(),
  });
}

export type MenuFormValues = z.infer<ReturnType<typeof createMenuSchema>>;
