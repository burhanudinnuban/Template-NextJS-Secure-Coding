'use client';

import { type ReactNode, useEffect, useId, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Icon } from '@/components/atoms';

export interface ModalProps {
  open: boolean;
  title: string;
  description?: string;
  /** Called on the close button and on Escape. */
  onClose: () => void;
  closeLabel: string;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

/** Width from tablet up. On mobile the modal is a full-width bottom sheet. */
const SIZES = { sm: 'tablet:max-w-md', md: 'tablet:max-w-lg', lg: 'tablet:max-w-3xl' };

/**
 * Accessible modal built on the native `<dialog>`: focus is trapped and restored by the
 * browser, Escape closes it, the page behind is inert. Content is only mounted while open,
 * so forms start fresh every time. Put the form buttons in `<FormActions sticky>`.
 */
export function Modal({
  open,
  title,
  description,
  onClose,
  closeLabel,
  size = 'md',
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || typeof dialog.showModal !== 'function') {
      return;
    }
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={onClose}
      className={cn(
        'bg-surface p-0 shadow-2xl ring-1 ring-fg/5',
        // mobile: bottom sheet · tablet/desktop: centred card
        'mx-0 mt-auto mb-0 w-full max-w-none rounded-t-2xl',
        'tablet:m-auto tablet:w-[calc(100%-2rem)] tablet:rounded-xl',
        'backdrop:bg-slate-900/50 backdrop:backdrop-blur-[2px]',
        SIZES[size],
      )}
    >
      {open && (
        <div className="flex max-h-[90dvh] flex-col tablet:max-h-[85vh]">
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div className="min-w-0 space-y-1">
              <h2 id={titleId} className="text-base font-semibold text-fg">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="text-sm text-fg-muted">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="-mt-1 -mr-2 rounded-lg p-1.5 text-fg-subtle hover:bg-surface-hover hover:text-fg-soft focus-visible:outline-2 focus-visible:outline-brand-600"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="overflow-y-auto px-6 py-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}
