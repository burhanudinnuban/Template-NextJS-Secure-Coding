import type { ReactNode } from 'react';

export interface BarListItem {
  key: string;
  label: ReactNode;
  value: number;
}

export interface BarListProps {
  items: BarListItem[];
  formatValue: (value: number) => string;
  /** Accessible name of the list. */
  label: string;
}

/**
 * Ranked horizontal bars: one hue, largest first, the figure printed at the end of each row
 * (so the bar never has to be read on its own). SVG bars: no inline styles (strict CSP).
 */
export function BarList({ items, formatValue, label }: BarListProps) {
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <ul aria-label={label} className="space-y-3">
      {items.map((item) => {
        const percent = item.value > 0 ? Math.max(1, (item.value / max) * 100) : 0;
        return (
          <li key={item.key} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-fg-soft">{item.label}</span>
              <span className="shrink-0 font-medium text-fg tabular-nums">
                {formatValue(item.value)}
              </span>
            </div>
            <svg aria-hidden="true" className="block h-2 w-full" focusable="false">
              <rect width={`${percent}%`} height="8" rx="4" className="fill-chart-1" />
            </svg>
          </li>
        );
      })}
    </ul>
  );
}
