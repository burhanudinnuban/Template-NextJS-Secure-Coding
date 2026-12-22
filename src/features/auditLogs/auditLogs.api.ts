import axios from 'axios';
import { type ApiSuccessBody, http, unwrap, unwrapPaginated } from '@/lib/api';
import type {
  AuditIntegrityReport,
  AuditLog,
  AuditLogFilters,
  AuditLogsQuery,
} from './auditLogs.types';

/** Export and verification read many rows. */
const SLOW_REQUEST_TIMEOUT_MS = 120_000;

/** `datetime-local` value (local time) -> ISO 8601 in UTC; invalid -> no filter. */
function toIso(value: string): string | undefined {
  if (!value) {
    return undefined;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/** Query parameters of the filters: empty values are left out (the backend validates all). */
export function toAuditParams(filters: AuditLogFilters): Record<string, string> {
  const params: Record<string, string> = {};
  const add = (key: keyof AuditLogFilters, value: string | undefined) => {
    const trimmed = value?.trim();
    if (trimmed) {
      params[key] = trimmed;
    }
  };
  add('action', filters.action);
  add('actorId', filters.actorId);
  add('targetType', filters.targetType);
  add('targetId', filters.targetId);
  add('ip', filters.ip);
  add('from', toIso(filters.from));
  add('to', toIso(filters.to));
  return params;
}

/** A failed blob request carries its JSON error envelope as a Blob: parse it for the message. */
async function withJsonError<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text()) as unknown;
      } catch {
        // Not JSON: keep the generic HTTP error.
      }
    }
    throw error;
  }
}

export const auditLogsApi = {
  list: ({ page, limit }: AuditLogsQuery, filters: AuditLogFilters) =>
    unwrapPaginated(
      http.get<ApiSuccessBody<AuditLog[]>>('/audit-logs', {
        params: { page, limit, ...toAuditParams(filters) },
      }),
    ),

  /** CSV of the filtered records (spreadsheet-safe: formula cells are neutralised server-side). */
  exportCsv: async (filters: AuditLogFilters): Promise<Blob> => {
    const response = await withJsonError(
      http.get<Blob>('/audit-logs/export', {
        params: toAuditParams(filters),
        responseType: 'blob',
        timeout: SLOW_REQUEST_TIMEOUT_MS,
      }),
    );
    return response.data;
  },

  verifyIntegrity: () =>
    unwrap(
      http.get<ApiSuccessBody<AuditIntegrityReport>>('/audit-logs/integrity', {
        timeout: SLOW_REQUEST_TIMEOUT_MS,
      }),
    ),
};
