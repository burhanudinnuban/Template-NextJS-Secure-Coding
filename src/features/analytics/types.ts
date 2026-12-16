/** Mirrors the backend `ApiTrafficReportDto` (`GET /analytics/api-traffic`). */
export interface ApiTrafficReport {
  from: string;
  to: string;
  /** Up to 2 days: hourly buckets, otherwise daily. */
  interval: 'hour' | 'day';
  timezone: string;
  overview: {
    total: number;
    serverErrors: number;
    clientErrors: number;
    avgMs: number;
    p95Ms: number;
    uniqueIps: number;
    uniqueUsers: number;
  };
  /** One entry per bucket (no gaps), local time of `timezone`: `YYYY-MM-DDTHH:mm:ss`. */
  timeseries: {
    bucket: string;
    total: number;
    serverErrors: number;
    clientErrors: number;
    avgMs: number;
  }[];
  endpoints: {
    method: string;
    /** Route template, e.g. `/api/v1/users/:id`, or `(unmatched)`. */
    route: string;
    total: number;
    serverErrors: number;
    clientErrors: number;
    avgMs: number;
    p95Ms: number;
  }[];
  statusCodes: { statusCode: number; total: number }[];
  errorCodes: { errorCode: string; total: number }[];
  topIps: { ip: string; total: number; errors: number; users: number; lastSeenAt: string }[];
  topUsers: {
    userId: string;
    email: string | null;
    fullName: string | null;
    total: number;
    errors: number;
  }[];
}

export const TRAFFIC_RANGES = ['24h', '7d', '30d'] as const;
export type TrafficRange = (typeof TRAFFIC_RANGES)[number];

export interface TrafficQuery {
  from: string;
  to: string;
  timezone: string;
}
