import { type ApiSuccessBody, http, unwrap, unwrapPaginated } from '@/lib/api';
import type {
  AlertUpdatePayload,
  SecurityAlert,
  SecurityAlertSummary,
  SecurityAlertsQuery,
} from './securityAlerts.types';

/** Path parameters are always encoded (no path injection via ids). */
const alertPath = (id: string) => `/security-alerts/${encodeURIComponent(id)}`;

export function toAlertParams({
  page,
  limit,
  status,
  severity,
}: SecurityAlertsQuery): Record<string, string | number> {
  const params: Record<string, string | number> = { page, limit };
  if (status === 'active') {
    params.active = 'true';
  } else if (status !== 'all') {
    params.status = status;
  }
  if (severity) {
    params.severity = severity;
  }
  return params;
}

export const securityAlertsApi = {
  list: (query: SecurityAlertsQuery) =>
    unwrapPaginated(
      http.get<ApiSuccessBody<SecurityAlert[]>>('/security-alerts', {
        params: toAlertParams(query),
      }),
    ),

  summary: () => unwrap(http.get<ApiSuccessBody<SecurityAlertSummary>>('/security-alerts/summary')),

  update: (id: string, payload: AlertUpdatePayload) =>
    unwrap(http.patch<ApiSuccessBody<SecurityAlert>>(alertPath(id), payload)),
};
