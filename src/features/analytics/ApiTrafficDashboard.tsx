'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Badge, Button, Card, CardHeader, Icon, Select, Skeleton } from '@/components/atoms';
import { Alert, BarList, StatCard } from '@/components/molecules';
import {
  type ChartPoint,
  DataTable,
  type DataTableColumn,
  TimeSeriesChart,
} from '@/components/organisms';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { rangeChanged, reportRequested, selectAnalyticsState } from './analytics.slice';
import { type ApiTrafficReport, TRAFFIC_RANGES, type TrafficRange } from './analytics.types';

type Endpoint = ApiTrafficReport['endpoints'][number];
type TopIp = ApiTrafficReport['topIps'][number];
type TopUser = ApiTrafficReport['topUsers'][number];

const BUCKET_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;

/** Buckets are wall-clock times of the report's time zone: read them as UTC, print as UTC. */
function bucketDate(bucket: string): Date | null {
  return BUCKET_PATTERN.test(bucket) ? new Date(`${bucket}Z`) : null;
}

const isRange = (value: string): value is TrafficRange =>
  (TRAFFIC_RANGES as readonly string[]).includes(value);

/**
 * API traffic dashboard: one filter row scopes everything below it (key figures, charts and
 * tables all describe the same period).
 */
export function ApiTrafficDashboard() {
  const t = useTranslations('analytics');
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const { range, report, loading, error } = useAppSelector(selectAnalyticsState);

  useEffect(() => {
    dispatch(reportRequested());
  }, [dispatch]);

  const count = (value: number) => format.number(value);
  const compact = (value: number) =>
    format.number(value, { notation: 'compact', maximumFractionDigits: 1 });
  const ms = (value: number) =>
    t('units.ms', { value: format.number(value, { maximumFractionDigits: 0 }) });
  const percent = (value: number) =>
    format.number(value, { style: 'percent', maximumFractionDigits: 1 });

  const points: ChartPoint[] = (report?.timeseries ?? []).map((bucket) => {
    const date = bucketDate(bucket.bucket);
    const hourly = report?.interval === 'hour';
    const label = date
      ? format.dateTime(date, {
          timeZone: 'UTC',
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          ...(hourly ? { hour: '2-digit', minute: '2-digit' } : {}),
        })
      : bucket.bucket;
    const shortLabel = date
      ? format.dateTime(
          date,
          hourly
            ? { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' }
            : { timeZone: 'UTC', day: 'numeric', month: 'short' },
        )
      : bucket.bucket;
    return {
      label,
      shortLabel,
      values: [
        bucket.total - bucket.clientErrors - bucket.serverErrors,
        bucket.clientErrors,
        bucket.serverErrors,
      ],
    };
  });
  const latencyPoints: ChartPoint[] = points.map((point, index) => {
    const bucket = report?.timeseries[index];
    // No request in the bucket = no latency (a gap), not 0 ms.
    return { ...point, values: [bucket && bucket.total > 0 ? bucket.avgMs : null] };
  });

  const overview = report?.overview;
  const initialLoad = loading && !report;

  const endpointColumns: DataTableColumn<Endpoint>[] = [
    {
      key: 'endpoint',
      header: t('endpoints.endpoint'),
      mobile: 'title',
      cell: (row) => (
        <span className="inline-flex min-w-0 items-center gap-2">
          <Badge tone="neutral">{row.method}</Badge>
          <span className="truncate font-mono text-sm text-fg">
            {row.route === '(unmatched)' ? t('endpoints.unmatched') : row.route}
          </span>
        </span>
      ),
    },
    {
      key: 'total',
      header: t('endpoints.total'),
      align: 'right',
      cell: (row) => <span className="tabular-nums">{count(row.total)}</span>,
    },
    {
      key: 'errors',
      header: t('endpoints.errors'),
      align: 'right',
      cell: (row) => (
        <span className="tabular-nums">
          {count(row.clientErrors)} / {count(row.serverErrors)}
        </span>
      ),
    },
    {
      key: 'avg',
      header: t('endpoints.avg'),
      align: 'right',
      visibleFrom: 'desktop',
      cell: (row) => <span className="tabular-nums">{ms(row.avgMs)}</span>,
    },
    {
      key: 'p95',
      header: t('endpoints.p95'),
      align: 'right',
      cell: (row) => <span className="tabular-nums">{ms(row.p95Ms)}</span>,
    },
  ];

  const ipColumns: DataTableColumn<TopIp>[] = [
    {
      key: 'ip',
      header: t('clients.ip'),
      mobile: 'title',
      cell: (row) => <span className="font-mono text-sm text-fg">{row.ip}</span>,
    },
    {
      key: 'total',
      header: t('clients.requests'),
      align: 'right',
      cell: (row) => <span className="tabular-nums">{count(row.total)}</span>,
    },
    {
      key: 'errors',
      header: t('clients.errors'),
      align: 'right',
      cell: (row) => <span className="tabular-nums">{count(row.errors)}</span>,
    },
    {
      key: 'users',
      header: t('clients.users'),
      align: 'right',
      visibleFrom: 'desktop',
      cell: (row) => <span className="tabular-nums">{count(row.users)}</span>,
    },
    {
      key: 'lastSeen',
      header: t('clients.lastSeen'),
      visibleFrom: 'desktop',
      cell: (row) =>
        format.dateTime(new Date(row.lastSeenAt), { dateStyle: 'medium', timeStyle: 'short' }),
    },
  ];

  const userColumns: DataTableColumn<TopUser>[] = [
    {
      key: 'user',
      header: t('clients.user'),
      mobile: 'title',
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-fg">{row.fullName ?? t('clients.unknownUser')}</p>
          {row.email && <p className="truncate text-xs text-fg-muted">{row.email}</p>}
        </div>
      ),
    },
    {
      key: 'total',
      header: t('clients.requests'),
      align: 'right',
      cell: (row) => <span className="tabular-nums">{count(row.total)}</span>,
    },
    {
      key: 'errors',
      header: t('clients.errors'),
      align: 'right',
      cell: (row) => <span className="tabular-nums">{count(row.errors)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      {/* One filter row above everything it scopes. */}
      <div className="flex flex-wrap items-center gap-3">
        <Select
          aria-label={t('range.label')}
          compact
          startIcon="calendar"
          className="w-56"
          value={range}
          options={TRAFFIC_RANGES.map((value) => ({ value, label: t(`range.${value}`) }))}
          onChange={(event) => {
            if (isRange(event.target.value)) {
              dispatch(rangeChanged(event.target.value));
            }
          }}
        />
        <Button
          variant="secondary"
          size="sm"
          loading={loading}
          onClick={() => dispatch(reportRequested())}
        >
          <Icon name="clock" size={16} />
          {t('refresh')}
        </Button>
        {report && (
          <span className="text-sm text-fg-muted">
            {t('timezone', { timezone: report.timezone })}
          </span>
        )}
      </div>

      {error && <Alert variant="error">{errorMessage(error)}</Alert>}

      <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
        <StatCard
          label={t('kpi.total')}
          icon="chart"
          loading={initialLoad}
          value={overview ? compact(overview.total) : '–'}
          hint={overview ? t('kpi.totalHint', { total: count(overview.total) }) : undefined}
        />
        <StatCard
          label={t('kpi.serverErrors')}
          icon="alert-triangle"
          tone="amber"
          loading={initialLoad}
          value={
            overview
              ? percent(overview.total > 0 ? overview.serverErrors / overview.total : 0)
              : '–'
          }
          hint={
            overview
              ? t('kpi.serverErrorsHint', {
                  server: count(overview.serverErrors),
                  client: count(overview.clientErrors),
                })
              : undefined
          }
        />
        <StatCard
          label={t('kpi.p95')}
          icon="clock"
          tone="violet"
          loading={initialLoad}
          value={overview ? ms(overview.p95Ms) : '–'}
          hint={overview ? t('kpi.p95Hint', { avg: ms(overview.avgMs) }) : undefined}
        />
        <StatCard
          label={t('kpi.clients')}
          icon="globe"
          tone="emerald"
          loading={initialLoad}
          value={overview ? count(overview.uniqueIps) : '–'}
          hint={overview ? t('kpi.clientsHint', { users: count(overview.uniqueUsers) }) : undefined}
        />
      </div>

      <Card className="space-y-4">
        <CardHeader title={t('traffic.title')} description={t('traffic.description')} />
        {initialLoad ? (
          <Skeleton className="h-72 w-full" />
        ) : (
          <TimeSeriesChart
            kind="columns"
            title={t('traffic.title')}
            integers
            stale={loading}
            series={[
              { label: t('traffic.success'), tone: 1 },
              { label: t('traffic.clientErrors'), tone: 2 },
              { label: t('traffic.serverErrors'), tone: 3 },
            ]}
            points={points}
            totalLabel={t('traffic.total')}
            formatValue={count}
            formatTick={compact}
            hint={t('chart.hint')}
            tableToggleLabel={t('chart.showTable')}
            periodLabel={t('chart.period')}
          />
        )}
      </Card>

      <Card className="space-y-4">
        <CardHeader title={t('latency.title')} description={t('latency.description')} />
        {initialLoad ? (
          <Skeleton className="h-72 w-full" />
        ) : (
          <TimeSeriesChart
            kind="line"
            title={t('latency.title')}
            stale={loading}
            series={[{ label: t('latency.average'), tone: 1 }]}
            points={latencyPoints}
            formatValue={ms}
            formatTick={(value) => format.number(value)}
            hint={t('chart.hint')}
            tableToggleLabel={t('chart.showTable')}
            periodLabel={t('chart.period')}
          />
        )}
      </Card>

      <div className="grid gap-6 desktop:grid-cols-2">
        <Card className="space-y-4">
          <CardHeader title={t('statusCodes.title')} description={t('statusCodes.description')} />
          {report && report.statusCodes.length > 0 ? (
            <BarList
              label={t('statusCodes.title')}
              formatValue={count}
              items={report.statusCodes.map((row) => ({
                key: String(row.statusCode),
                label: <span className="font-mono">{row.statusCode}</span>,
                value: row.total,
              }))}
            />
          ) : (
            <p className="text-sm text-fg-muted">{initialLoad ? '…' : t('empty')}</p>
          )}
        </Card>
        <Card className="space-y-4">
          <CardHeader title={t('errorCodes.title')} description={t('errorCodes.description')} />
          {report && report.errorCodes.length > 0 ? (
            <BarList
              label={t('errorCodes.title')}
              formatValue={count}
              items={report.errorCodes.map((row) => ({
                key: row.errorCode,
                label: <span className="font-mono">{row.errorCode}</span>,
                value: row.total,
              }))}
            />
          ) : (
            <p className="text-sm text-fg-muted">{initialLoad ? '…' : t('errorCodes.empty')}</p>
          )}
        </Card>
      </div>

      <DataTable
        caption={t('endpoints.title')}
        columns={endpointColumns}
        rows={report?.endpoints ?? []}
        getRowKey={(row) => `${row.method} ${row.route}`}
        loading={initialLoad}
        emptyIcon="chart"
        emptyMessage={t('empty')}
        toolbar={<h2 className="text-base font-semibold text-fg">{t('endpoints.title')}</h2>}
      />

      <div className="grid gap-6 desktop:grid-cols-2">
        <DataTable
          caption={t('clients.ipsTitle')}
          columns={ipColumns}
          rows={report?.topIps ?? []}
          getRowKey={(row) => row.ip}
          loading={initialLoad}
          emptyIcon="globe"
          emptyMessage={t('empty')}
          toolbar={<h2 className="text-base font-semibold text-fg">{t('clients.ipsTitle')}</h2>}
        />
        <DataTable
          caption={t('clients.usersTitle')}
          columns={userColumns}
          rows={report?.topUsers ?? []}
          getRowKey={(row) => row.userId}
          loading={initialLoad}
          emptyIcon="users"
          emptyMessage={t('empty')}
          toolbar={<h2 className="text-base font-semibold text-fg">{t('clients.usersTitle')}</h2>}
        />
      </div>
    </div>
  );
}
