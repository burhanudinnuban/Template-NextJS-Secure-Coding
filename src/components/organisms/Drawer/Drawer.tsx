'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Icon } from '@/components/atoms';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  closeLabel: string;
  /** Accessible name of the panel. */
  label: string;
  side?: 'left' | 'right';
  /** `dark` for the brand-coloured navigation, `light` follows the theme. */
  tone?: 'dark' | 'light';
  children: ReactNode;
}

/**
 * Off-canvas panel (mobile & tablet navigation), built on the native `<dialog>`:
 * focus trap, Escape to close and an inert page behind it come from the browser.
 */
export function Drawer({
  open,
  onClose,
  closeLabel,
  label,
  side = 'left',
  tone = 'dark',
  children,
}: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);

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
      aria-label={label}
      onClose={onClose}
      // A click on the backdrop lands on the <dialog> element itself.
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className={cn(
        'm-0 h-dvh max-h-none w-80 max-w-[85vw] p-0 shadow-2xl backdrop:bg-slate-950/60',
        side === 'right' && 'ml-auto',
        tone === 'dark' ? 'bg-brand-950 text-white' : 'bg-surface text-fg',
      )}
    >
      {open && (
        <div className="relative flex h-full flex-col">
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className={cn(
              'absolute top-4 right-3 z-10 rounded-lg p-1.5 focus-visible:outline-2',
              tone === 'dark'
                ? 'text-slate-300 hover:bg-white/10 hover:text-white focus-visible:outline-white'
                : 'text-fg-muted hover:bg-surface-hover hover:text-fg focus-visible:outline-brand-600',
            )}
          >
            <Icon name="close" size={18} />
          </button>
          {children}
        </div>
      )}
    </dialog>
  );
}
