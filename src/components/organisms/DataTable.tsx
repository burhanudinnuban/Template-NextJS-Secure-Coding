import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { IconName } from '../atoms/Icon';
import { Skeleton } from '../atoms/Skeleton';
import { Spinner } from '../atoms/Spinner';
import { EmptyState } from '../molecules/EmptyState';

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  /** Render the cell. Values are rendered as text by React (auto-escaped). */
  cell: (row: T) => ReactNode;
  className?: string;
  align?: 'left' | 'right';
  /**
   * Table view: hide the column on smaller screens.
   * `desktop` = only shown on laptops/desktops (keeps the tablet table readable).
   */
  visibleFrom?: 'tablet' | 'desktop';
  /**
   * Mobile card view: `title` = card heading (default: the first column), `actions` = button
   * row at the bottom, `hidden` = not shown on mobile. Other columns appear as "label: value".
   */
  mobile?: 'title' | 'actions' | 'hidden';
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  caption: string;
  /** Title of the empty state. */
  emptyMessage: ReactNode;
  emptyDescription?: ReactNode;
  emptyIcon?: IconName;
  /** e.g. an "Add" button inside the empty state. */
  emptyAction?: ReactNode;
  loading?: boolean;
  /** Search box, filters and actions above the table. */
  toolbar?: ReactNode;
  /** Pagination below the table. */
  footer?: ReactNode;
  /** Mobile: `cards` (default) stacks each row as a card, `scroll` keeps a scrollable table. */
  mobileLayout?: 'cards' | 'scroll';
}

const SKELETON_ROWS = [0, 1, 2, 3, 4];

/** Literal class names so Tailwind can find them. */
const VISIBLE_FROM = { tablet: 'max-tablet:hidden', desktop: 'max-desktop:hidden' };

/**
 * Generic, accessible data table inside a card — one component for every device:
 *   mobile  → rows as cards (or a scrollable table with `mobileLayout="scroll"`)
 *   tablet  → table without the `visibleFrom: 'desktop'` columns
 *   desktop → full table
 * Business components only describe the columns. While the first page loads it shows
 * skeletons; later reloads keep the rows visible with a small spinner.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  emptyMessage,
  emptyDescription,
  emptyIcon,
  emptyAction,
  loading = false,
  toolbar,
  footer,
  mobileLayout = 'cards',
}: DataTableProps<T>) {
  const cards = mobileLayout === 'cards';
  const firstLoad = loading && rows.length === 0;
  const empty = !loading && rows.length === 0;

  const titleColumns = columns.some((column) => column.mobile === 'title')
    ? columns.filter((column) => column.mobile === 'title')
    : columns.slice(0, 1);
  const detailColumns = columns.filter(
    (column) => !titleColumns.includes(column) && column.mobile === undefined,
  );
  const actionColumns = columns.filter((column) => column.mobile === 'actions');

  const columnClass = (column: DataTableColumn<T>) =>
    cn(
      column.align === 'right' ? 'text-right' : 'text-left',
      column.visibleFrom && VISIBLE_FROM[column.visibleFrom],
      column.className,
    );

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
      {toolbar && (
        <div className="flex flex-col gap-3 border-b border-line px-4 py-3 tablet:flex-row tablet:flex-wrap tablet:items-center">
          {toolbar}
        </div>
      )}

      {empty ? (
        <EmptyState
          title={emptyMessage}
          description={emptyDescription}
          icon={emptyIcon}
          action={emptyAction}
        />
      ) : (
        <div className="relative" aria-busy={loading}>
          {/* ---------- Mobile: cards ---------- */}
          {cards && (
            <ul
              aria-label={caption}
              className={cn(
                'divide-y divide-line/70 tablet:hidden',
                loading && !firstLoad && 'opacity-60',
              )}
            >
              {firstLoad &&
                SKELETON_ROWS.slice(0, 3).map((index) => (
                  <li key={`skeleton-${index}`} className="space-y-2 p-4">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-3/4" />
                  </li>
                ))}
              {rows.map((row) => (
                <li key={getRowKey(row)} className="space-y-3 p-4">
                  <div className="space-y-1 text-sm text-fg">
                    {titleColumns.map((column) => (
                      <div key={column.key}>{column.cell(row)}</div>
                    ))}
                  </div>
                  {detailColumns.length > 0 && (
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      {detailColumns.map((column) => (
                        <div key={column.key} className="min-w-0">
                          <dt className="text-xs text-fg-muted">{column.header}</dt>
                          <dd className="mt-0.5 text-fg-soft">{column.cell(row)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {actionColumns.map((column) => (
                    <div key={column.key} className="flex justify-end border-t border-line/70 pt-3">
                      {column.cell(row)}
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          )}

          {/* ---------- Tablet & desktop: table ---------- */}
          <div className={cn('overflow-x-auto', cards && 'max-tablet:hidden')}>
            <table className="min-w-full text-sm">
              <caption className="sr-only">{caption}</caption>
              <thead className="border-b border-line bg-surface-muted/80">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      className={cn(
                        'px-4 py-3 text-xs font-medium tracking-wide whitespace-nowrap text-fg-muted uppercase',
                        columnClass(column),
                      )}
                    >
                      {column.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody
                className={cn('divide-y divide-line/70', loading && !firstLoad && 'opacity-60')}
              >
                {firstLoad &&
                  SKELETON_ROWS.map((index) => (
                    <tr key={`skeleton-${index}`}>
                      {columns.map((column) => (
                        <td key={column.key} className={cn('px-4 py-4', columnClass(column))}>
                          <Skeleton className="h-4 w-full max-w-40" />
                        </td>
                      ))}
                    </tr>
                  ))}
                {rows.map((row) => (
                  <tr key={getRowKey(row)} className="transition-colors hover:bg-surface-muted/70">
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn('px-4 py-3 align-middle text-fg-soft', columnClass(column))}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {loading && !firstLoad && (
            <div className="absolute top-3 right-4 text-accent">
              <Spinner size="sm" />
            </div>
          )}
        </div>
      )}

      {footer && <div className="border-t border-line px-4 py-3">{footer}</div>}
    </div>
  );
}
