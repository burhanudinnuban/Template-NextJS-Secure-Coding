'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Badge, Button, Card, CardHeader, Icon } from '@/components/atoms';
import { Alert, FormField, Pagination, SelectField } from '@/components/molecules';
import { DataTable, type DataTableColumn, Modal } from '@/components/organisms';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  actorFilterChanged,
  exportRequested,
  filtersChanged,
  filtersReset,
  integrityRequested,
  listRequested,
  pageChanged,
  selectAuditLogsState,
} from './auditLogs.slice';
import { AUDIT_ACTIONS, AUDIT_TARGET_TYPES, type AuditLog } from './auditLogs.types';

const shortId = (id: string) => (id.length > 12 ? `${id.slice(0, 8)}…` : id);

function IntegrityPanel() {
  const t = useTranslations('auditLogs.integrity');
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const { checking, report, error } = useAppSelector(selectAuditLogsState).integrity;

  return (
    <Card className="space-y-4">
      <CardHeader
        title={t('title')}
        description={t('description')}
        actions={
          <Button
            variant="secondary"
            loading={checking}
            onClick={() => dispatch(integrityRequested())}
          >
            <Icon name="shield" size={18} />
            {t('verify')}
          </Button>
        }
      />
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      {report?.valid && (
        <Alert variant="success" title={t('validTitle')}>
          <p>
            {t('validBody', {
              sealed: format.number(report.sealedRecords),
              unsealed: format.number(report.unsealedRecords),
            })}
          </p>
          {report.headHash && (
            <p className="mt-2 text-xs">
              {t('headHash')}{' '}
              <code className="font-mono break-all select-all">{report.headHash}</code>
            </p>
          )}
          <p className="mt-1 text-xs opacity-80">{t('anchorHint')}</p>
        </Alert>
      )}
      {report && !report.valid && (
        <Alert variant="error" title={t('brokenTitle')}>
          {report.firstBrokenRecord
            ? t('brokenBody', {
                seq: report.firstBrokenRecord.seq,
                reason: t(`reason.${report.firstBrokenRecord.reason}`),
              })
            : t('brokenUnknown')}
        </Alert>
      )}
    </Card>
  );
}

/** Field list of one audit record (metadata printed as text: never interpreted as HTML). */
function AuditLogDetail({ log }: { log: AuditLog }) {
  const t = useTranslations('auditLogs');
  const format = useFormatter();
  const rows: [string, string][] = [
    [
      t('table.time'),
      format.dateTime(new Date(log.createdAt), { dateStyle: 'full', timeStyle: 'medium' }),
    ],
    [t('table.action'), log.action],
    [
      t('table.actor'),
      log.actor ? `${log.actor.fullName} <${log.actor.email}>` : (log.actorId ?? t('table.system')),
    ],
    [t('table.target'), log.targetType ? `${log.targetType} · ${log.targetId ?? ''}` : '–'],
    [t('table.ip'), log.ip ?? '–'],
    [t('detail.userAgent'), log.userAgent ?? '–'],
    [t('detail.requestId'), log.requestId ?? '–'],
    [t('table.sealed'), log.sealed ? t('detail.sealedYes') : t('detail.sealedNo')],
  ];
  return (
    <div className="space-y-4">
      <dl className="grid gap-x-4 gap-y-2 text-sm tablet:grid-cols-[10rem_1fr]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-fg-muted">{label}</dt>
            <dd className="min-w-0 break-words text-fg">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="space-y-1">
        <p className="text-sm font-medium text-fg">{t('detail.metadata')}</p>
        <pre className="max-h-72 overflow-auto rounded-lg bg-surface-muted p-3 font-mono text-xs text-fg-soft">
          {JSON.stringify(log.metadata, null, 2)}
        </pre>
      </div>
    </div>
  );
}

/**
 * Audit trail: tamper-evident records of security-relevant actions, with filters,
 * a CSV export of the filtered records and a check of the integrity chain.
 */
export function AuditLogsView() {
  const t = useTranslations('auditLogs');
  const tCommon = useTranslations('common');
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const { items, meta, filters, actorLabel, loading, error, exporting } =
    useAppSelector(selectAuditLogsState);
  const [selected, setSelected] = useState<AuditLog | null>(null);

  useEffect(() => {
    dispatch(listRequested());
  }, [dispatch]);

  const filtered = Object.values(filters).some((value) => value !== '');

  const columns: DataTableColumn<AuditLog>[] = [
    {
      key: 'time',
      header: t('table.time'),
      cell: (log) => (
        <span className="whitespace-nowrap tabular-nums">
          {format.dateTime(new Date(log.createdAt), { dateStyle: 'medium', timeStyle: 'medium' })}
        </span>
      ),
    },
    {
      key: 'action',
      header: t('table.action'),
      mobile: 'title',
      cell: (log) => <code className="font-mono text-sm text-fg">{log.action}</code>,
    },
    {
      key: 'actor',
      header: t('table.actor'),
      cell: (log) => {
        if (!log.actorId) {
          return <span className="text-fg-muted">{t('table.system')}</span>;
        }
        const label = log.actor?.fullName ?? shortId(log.actorId);
        const actorId = log.actorId;
        return (
          <div className="flex min-w-0 items-center gap-1">
            <div className="min-w-0">
              <p className="truncate text-fg">
                {label}
                {log.actor?.deleted && (
                  <Badge tone="neutral" className="ml-2">
                    {t('table.deleted')}
                  </Badge>
                )}
              </p>
              {log.actor && <p className="truncate text-xs text-fg-muted">{log.actor.email}</p>}
            </div>
            <Button
              size="sm"
              variant="ghost"
              iconOnly
              aria-label={t('actions.filterActor', { name: label })}
              title={t('actions.filterActor', { name: label })}
              onClick={() => dispatch(actorFilterChanged({ id: actorId, label }))}
            >
              <Icon name="search" size={14} />
            </Button>
          </div>
        );
      },
    },
    {
      key: 'target',
      header: t('table.target'),
      visibleFrom: 'tablet',
      cell: (log) =>
        log.targetType ? (
          <span className="text-sm">
            <span className="text-fg-soft">{log.targetType}</span>
            {log.targetId && (
              <span className="ml-1 font-mono text-xs text-fg-muted" title={log.targetId}>
                {shortId(log.targetId)}
              </span>
            )}
          </span>
        ) : (
          <span className="text-fg-subtle">–</span>
        ),
    },
    {
      key: 'ip',
      header: t('table.ip'),
      visibleFrom: 'desktop',
      cell: (log) => <span className="font-mono text-xs">{log.ip ?? '–'}</span>,
    },
    {
      key: 'sealed',
      header: t('table.sealed'),
      visibleFrom: 'desktop',
      cell: (log) =>
        log.sealed ? (
          <span className="inline-flex items-center gap-1 text-xs text-fg-muted">
            <Icon name="lock" size={14} />
            {t('table.sealedYes')}
          </span>
        ) : (
          <Badge tone="warning">{t('table.sealedNo')}</Badge>
        ),
    },
    {
      key: 'detail',
      header: <span className="sr-only">{tCommon('actions')}</span>,
      align: 'right',
      mobile: 'actions',
      cell: (log) => (
        <Button
          size="sm"
          variant="ghost"
          iconOnly
          aria-label={t('actions.detail', { action: log.action })}
          title={t('actions.detailShort')}
          onClick={() => setSelected(log)}
        >
          <Icon name="eye" size={16} />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <IntegrityPanel />

      <Card className="space-y-4">
        <CardHeader
          title={t('filters.title')}
          actions={
            <>
              <Button
                variant="ghost"
                size="sm"
                disabled={!filtered}
                onClick={() => dispatch(filtersReset())}
              >
                {t('filters.reset')}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                loading={exporting}
                onClick={() => dispatch(exportRequested())}
              >
                <Icon name="download" size={16} />
                {t('actions.export')}
              </Button>
            </>
          }
        />
        <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
          <SelectField
            id="audit-action"
            label={t('filters.action')}
            value={filters.action}
            options={[
              { value: '', label: t('filters.all') },
              ...AUDIT_ACTIONS.map((action) => ({ value: action, label: action })),
            ]}
            onChange={(event) => dispatch(filtersChanged({ action: event.target.value }))}
          />
          <SelectField
            id="audit-target-type"
            label={t('filters.targetType')}
            value={filters.targetType}
            options={[
              { value: '', label: t('filters.all') },
              ...AUDIT_TARGET_TYPES.map((type) => ({ value: type, label: type })),
            ]}
            onChange={(event) => dispatch(filtersChanged({ targetType: event.target.value }))}
          />
          <FormField
            id="audit-target-id"
            label={t('filters.targetId')}
            maxLength={64}
            autoComplete="off"
            value={filters.targetId}
            onChange={(event) => dispatch(filtersChanged({ targetId: event.target.value }))}
          />
          <FormField
            id="audit-ip"
            label={t('filters.ip')}
            maxLength={45}
            autoComplete="off"
            placeholder="203.0.113.7"
            value={filters.ip}
            onChange={(event) => dispatch(filtersChanged({ ip: event.target.value }))}
          />
          <FormField
            id="audit-from"
            label={t('filters.from')}
            type="datetime-local"
            value={filters.from}
            onChange={(event) => dispatch(filtersChanged({ from: event.target.value }))}
          />
          <FormField
            id="audit-to"
            label={t('filters.to')}
            type="datetime-local"
            value={filters.to}
            onChange={(event) => dispatch(filtersChanged({ to: event.target.value }))}
          />
        </div>
        {filters.actorId && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-fg-muted">{t('filters.actor')}</span>
            <Badge tone="info">{actorLabel ?? shortId(filters.actorId)}</Badge>
            <Button
              size="sm"
              variant="ghost"
              iconOnly
              aria-label={t('filters.clearActor')}
              title={t('filters.clearActor')}
              onClick={() => dispatch(actorFilterChanged(null))}
            >
              <Icon name="close" size={14} />
            </Button>
          </div>
        )}
        <p className="text-xs text-fg-muted">{t('filters.exportHint')}</p>
      </Card>

      {error && <Alert variant="error">{errorMessage(error)}</Alert>}

      <DataTable
        caption={t('table.caption')}
        columns={columns}
        rows={items}
        getRowKey={(log) => log.id}
        loading={loading}
        emptyIcon={filtered ? 'search' : 'clipboard'}
        emptyMessage={filtered ? tCommon('noResults') : t('table.empty')}
        emptyDescription={filtered ? tCommon('noResultsHint') : undefined}
        footer={
          meta && meta.total > 0 ? (
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              disabled={loading}
              onPageChange={(page) => dispatch(pageChanged(page))}
            />
          ) : undefined
        }
      />

      <Modal
        open={selected !== null}
        size="lg"
        title={t('detail.title')}
        description={selected?.action}
        closeLabel={tCommon('close')}
        onClose={() => setSelected(null)}
      >
        {selected && <AuditLogDetail log={selected} />}
      </Modal>
    </div>
  );
}
