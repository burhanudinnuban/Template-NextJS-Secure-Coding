'use client';

import { type ReactNode, useState } from 'react';
import { usePathname } from '@/i18n/navigation';
import { Icon } from '@/components/atoms';
import { Drawer } from '../Drawer/Drawer';

export interface MobileMenuProps {
  /** Accessible name of the toggle button and the panel. */
  label: string;
  closeLabel: string;
  children: ReactNode;
}

/**
 * Hamburger button + slide-in panel for mobile and tablet. Closes on Escape, on a click on
 * the backdrop and automatically after navigating to another page.
 */
export function MobileMenu({ label, closeLabel, children }: MobileMenuProps) {
  const pathname = usePathname();
  // Remember on which page the menu was opened: navigating away closes it by itself.
  const [openOn, setOpenOn] = useState<string | null>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpenOn(pathname)}
        aria-label={label}
        className="rounded-lg p-2 text-fg-muted hover:bg-surface-hover hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-600"
      >
        <Icon name="menu" />
      </button>
      <Drawer
        open={openOn === pathname}
        onClose={() => setOpenOn(null)}
        label={label}
        closeLabel={closeLabel}
        side="right"
        tone="light"
      >
        <div className="flex h-full flex-col gap-6 overflow-y-auto px-4 pt-16 pb-6">{children}</div>
      </Drawer>
    </>
  );
}
