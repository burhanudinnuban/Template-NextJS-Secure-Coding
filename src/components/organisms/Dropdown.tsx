'use client';

import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export interface DropdownProps {
  /** Content of the toggle button (e.g. avatar + name). */
  trigger: ReactNode;
  /** Accessible name of the toggle button. */
  label: string;
  /** Panel content: links and buttons (choosing one closes the panel). */
  children: ReactNode;
  className?: string;
}

/**
 * Disclosure drop-down (button + panel). Closes on Escape, on a click outside and after
 * choosing an entry. Keyboard users tab through the entries like normal links/buttons.
 */
export function Dropdown({ trigger, label, children, className }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-lg p-1 text-left hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-brand-600"
      >
        {trigger}
      </button>
      <div
        id={panelId}
        hidden={!open}
        // Choosing a link or button closes the panel; form controls (e.g. a select) do not.
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a, button')) {
            setOpen(false);
          }
        }}
        className="absolute right-0 z-40 mt-2 w-64 origin-top-right rounded-xl border border-line bg-surface p-1.5 shadow-lg"
      >
        {children}
      </div>
    </div>
  );
}

/** Entry style for links/buttons inside a Dropdown. */
export const dropdownItemClassName =
  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-fg-soft hover:bg-surface-hover hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-600';
