import { type ApiSuccessBody, http, unwrap } from '@/lib/api';
import type { ApiTrafficReport, TrafficQuery, TrafficRange } from './analytics.types';

const RANGE_MS: Record<TrafficRange, number> = {
  '24h': 24 * 3600 * 1000,
  '7d': 7 * 24 * 3600 * 1000,
  '30d': 30 * 24 * 3600 * 1000,
};

/** The browser's time zone (buckets follow the reader's clock); UTC if unknown. */
export function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/** The period ending now. */
export function trafficQuery(range: TrafficRange, now: number, timezone: string): TrafficQuery {
  return {
    from: new Date(now - RANGE_MS[range]).toISOString(),
    to: new Date(now).toISOString(),
    timezone,
  };
}

export const analyticsApi = {
  apiTraffic: (query: TrafficQuery) =>
    unwrap(http.get<ApiSuccessBody<ApiTrafficReport>>('/analytics/api-traffic', { params: query })),
};
