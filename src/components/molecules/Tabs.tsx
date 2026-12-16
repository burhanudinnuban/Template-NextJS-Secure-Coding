'use client';

import { type KeyboardEvent, type ReactNode, useId } from 'react';
import { cn } from '@/lib/utils';

export interface TabItem<V extends string> {
  value: V;
  label: string;
  /** Optional counter shown next to the label. */
  count?: number;
}

export interface TabsProps<V extends string> {
  items: TabItem<V>[];
  value: V;
  onChange: (value: V) => void;
  ariaLabel: string;
  /** Content of the selected tab. */
  children: ReactNode;
}

/**
 * Accessible tabs (WAI-ARIA tab pattern): arrow keys move between tabs, only the selected
 * tab is in the tab order. Controlled: the parent keeps the selected value.
 */
export function Tabs<V extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  children,
}: TabsProps<V>) {
  const baseId = useId();
  const tabId = (item: V) => `${baseId}-tab-${item}`;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = items.findIndex((item) => item.value === value);
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step === 0 || index < 0) {
      return;
    }
    event.preventDefault();
    const next = items[(index + step + items.length) % items.length];
    onChange(next.value);
    document.getElementById(tabId(next.value))?.focus();
  };

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label={ariaLabel}
        onKeyDown={onKeyDown}
        className="flex gap-1 overflow-x-auto border-b border-line"
      >
        {items.map((item) => {
          const selected = item.value === value;
          return (
            <button
              key={item.value}
              id={tabId(item.value)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(item.value)}
              className={cn(
                '-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600',
                selected
                  ? 'border-brand-600 text-accent'
                  : 'border-transparent text-fg-muted hover:border-line-strong hover:text-fg-soft',
              )}
            >
              {item.label}
              {item.count !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-xs',
                    selected ? 'bg-accent-soft text-accent' : 'bg-surface-hover text-fg-soft',
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={tabId(value)}>
        {children}
      </div>
    </div>
  );
}
