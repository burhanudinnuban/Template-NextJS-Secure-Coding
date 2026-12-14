import type { ReactNode } from 'react';
import { Spinner } from '../../atoms/Spinner';
import { cn } from '@/lib/utils/cn';

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  /** Render the cell. Values are rendered as text by React (auto-escaped). */
  cell: (row: T) => ReactNode;
  className?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  caption: string;
  emptyMessage: ReactNode;
  loading?: boolean;
}

/** Generic, accessible table. Business components only describe the columns. */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  emptyMessage,
  loading = false,
}: DataTableProps<T>) {
  return (
    <div className="relative overflow-x-auto rounded-lg ring-1 ring-slate-200">
      <table className="min-w-full divide-y divide-slate-200 bg-white text-sm" aria-busy={loading}>
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-slate-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn('px-4 py-3 text-left font-semibold text-slate-700', column.className)}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.length === 0 && !loading && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-slate-500">
                {emptyMessage}
              </td>
            </tr>
          )}
          {rows.map((row) => (
            <tr key={getRowKey(row)} className="hover:bg-slate-50">
              {columns.map((column) => (
                <td key={column.key} className={cn('px-4 py-3 text-slate-800', column.className)}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/60">
          <Spinner className="text-brand-600" />
        </div>
      )}
    </div>
  );
}
