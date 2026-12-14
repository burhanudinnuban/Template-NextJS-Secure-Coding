import type { ReactNode } from 'react';

export interface AppHeaderProps {
  title: string;
  /** Right side content: language switcher, user menu, ... */
  actions?: ReactNode;
}

export function AppHeader({ title, actions }: AppHeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <span className="text-lg font-semibold text-brand-700">{title}</span>
      <div className="flex items-center gap-3">{actions}</div>
    </header>
  );
}
