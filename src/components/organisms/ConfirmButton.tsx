'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button, type ButtonProps } from '../atoms/Button';
import { Icon } from '../atoms/Icon';
import { FormActions } from '../molecules/FormActions';
import { Modal } from './Modal';

export interface ConfirmButtonProps extends Omit<ButtonProps, 'onClick'> {
  /** Question in the dialog, e.g. "Delete user Budi?". */
  confirmTitle: string;
  /** Consequences, e.g. "This cannot be undone." */
  confirmDescription?: string;
  /** Text of the confirm button, e.g. "Delete". */
  confirmLabel: string;
  onConfirm: () => void;
}

/**
 * Button for destructive actions: it opens a confirmation dialog first.
 * Usage: `<ConfirmButton confirmTitle="Delete?" confirmLabel="Delete" onConfirm={...}>Delete</ConfirmButton>`
 * (works with `iconOnly` + `aria-label` too).
 */
export function ConfirmButton({
  confirmTitle,
  confirmDescription,
  confirmLabel,
  onConfirm,
  children,
  ...buttonProps
}: ConfirmButtonProps) {
  const t = useTranslations('common');
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" {...buttonProps} onClick={() => setOpen(true)}>
        {children}
      </Button>
      <Modal
        open={open}
        size="sm"
        title={confirmTitle}
        closeLabel={t('close')}
        onClose={() => setOpen(false)}
      >
        <div className="flex gap-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
            <Icon name="alert-triangle" />
          </span>
          <p className="pt-2 text-sm text-fg-soft">{confirmDescription ?? t('irreversible')}</p>
        </div>
        <FormActions className="mt-6">
          <Button variant="secondary" onClick={() => setOpen(false)}>
            {t('cancel')}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setOpen(false);
              onConfirm();
            }}
          >
            {confirmLabel}
          </Button>
        </FormActions>
      </Modal>
    </>
  );
}
