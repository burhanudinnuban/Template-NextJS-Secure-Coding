'use client';

import { motion, useReducedMotion } from 'motion/react';
import { type KeyboardEvent, type ReactNode, useId } from 'react';
import { SPRING_LAYOUT } from '@/lib/ease';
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
 * The underline glides to the selected tab on a spring (BeUI shared-layout motion).
 */
export function Tabs<V extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  children,
}: TabsProps<V>) {
  const baseId = useId();
  const reduceMotion = useReducedMotion();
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
      {/* layoutScroll: the indicator is measured correctly when the tab row is scrolled. */}
      <motion.div
        layoutScroll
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
                'relative -mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-200 ease-out',
                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                selected
                  ? 'border-transparent text-accent'
                  : 'border-transparent text-fg-muted hover:border-line-strong hover:text-fg-soft',
              )}
            >
              {selected && (
                <motion.span
                  aria-hidden="true"
                  layoutId={reduceMotion ? undefined : `${baseId}-indicator`}
                  transition={SPRING_LAYOUT}
                  className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-primary"
                />
              )}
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
      </motion.div>
      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={tabId(value)}>
        {children}
      </div>
    </div>
  );
}
