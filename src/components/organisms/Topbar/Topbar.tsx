import type { ReactNode } from 'react';
import { Icon } from '@/components/atoms';

export interface TopbarProps {
  /** Opens the mobile navigation drawer. */
  onMenuClick: () => void;
  menuLabel: string;
  /** Left side on large screens (e.g. a search box or the page context). */
  start?: ReactNode;
  /** Right side: language switcher, user menu... */
  actions: ReactNode;
}

/** Sticky bar above the dashboard content. */
export function Topbar({ onMenuClick, menuLabel, start, actions }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur tablet:px-6 desktop:px-8">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label={menuLabel}
        className="-ml-1 rounded-lg p-2 text-fg-muted hover:bg-surface-hover hover:text-fg-soft focus-visible:outline-2 focus-visible:outline-brand-600 desktop:hidden"
      >
        <Icon name="menu" />
      </button>
      <div className="min-w-0 flex-1">{start}</div>
      <div className="flex items-center gap-2 tablet:gap-3">{actions}</div>
    </header>
  );
}
