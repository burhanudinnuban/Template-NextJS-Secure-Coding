'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import {
  Badge,
  type BadgeProps,
  Button,
  fieldClassName,
  Icon,
  type IconName,
  Label,
} from '@/components/atoms';
import { Alert, FormActions, Pagination, SelectField } from '@/components/molecules';
import { DataTable, type DataTableColumn, Modal } from '@/components/organisms';
import { PERMISSIONS } from '@/config/permissions';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { cn } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useHasPermission } from '../auth/auth.permissions';
import {
  listRequested,
  pageChanged,
  selectSecurityAlertsState,
  severityFilterChanged,
  statusFilterChanged,
  summaryRequested,
  updateRequested,
  updateReset,
} from './securityAlerts.slice';
import {
  ALERT_SEVERITIES,
  ALERT_STATUSES,
  type AlertSeverity,
  type AlertStatus,
  type AlertStatusFilter,
  type SecurityAlert,
} from './securityAlerts.types';

const NOTE_MAX_LENGTH = 500;

/** Severity is a status: always an icon AND a word, never colour alone. */
const SEVERITY_STYLE: Record<AlertSeverity, { tone: BadgeProps['tone']; icon: IconName }> = {
  critical: { tone: 'danger', icon: 'x-circle' },
  high: { tone: 'danger', icon: 'alert-triangle' },
  medium: { tone: 'warning', icon: 'alert-circle' },
  low: { tone: 'info', icon: 'info' },
};

const STATUS_TONE: Record<AlertStatus, BadgeProps['tone']> = {
  open: 'warning',
  acknowledged: 'info',
  resolved: 'success',
};

const STATUS_FILTERS: AlertStatusFilter[] = ['active', ...ALERT_STATUSES, 'all'];

const isStatusFilter = (value: string): value is AlertStatusFilter =>
  (STATUS_FILTERS as string[]).includes(value);
const isSeverity = (value: string): value is AlertSeverity =>
  (ALERT_SEVERITIES as readonly string[]).includes(value);

function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  const t = useTranslations('securityAlerts.severity');
  const { tone, icon } = SEVERITY_STYLE[severity];
  return (
    <Badge tone={tone}>
      <Icon name={icon} size={12} />
      {t(severity)}
    </Badge>
  );
}

/** Translated rule name; unknown (newer) rules fall back to their id. */
function useRuleText() {
  const t = useTranslations('securityAlerts.rules');
  return {
    name: (rule: string) => (t.has(`${rule}.name`) ? t(`${rule}.name`) : rule),
    description: (rule: string) => (t.has(`${rule}.description`) ? t(`${rule}.description`) : ''),
  };
}

function AlertDetail({ alert, canManage }: { alert: SecurityAlert; canManage: boolean }) {
  const t = useTranslations('securityAlerts');
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const rule = useRuleText();
  const { submitting, error } = useAppSelector(selectSecurityAlertsState).update;
  const [note, setNote] = useState(alert.note ?? '');
  const dateTime = (value: string) =>
    format.dateTime(new Date(value), { dateStyle: 'medium', timeStyle: 'medium' });

  const rows: [string, string][] = [
    [
      t('table.subject'),
      `${t(`subjectType.${alert.subjectType}`)} · ${alert.subjectLabel ?? alert.subject}`,
    ],
    [t('table.occurrences'), format.number(alert.occurrences)],
    [t('detail.firstSeen'), dateTime(alert.firstSeenAt)],
    [t('table.lastSeen'), dateTime(alert.lastSeenAt)],
    [t('table.status'), t(`status.${alert.status}`)],
  ];
  if (alert.handledAt) {
    rows.push([
      t('detail.handledBy'),
      `${alert.handledByName ?? alert.handledBy ?? '–'} · ${dateTime(alert.handledAt)}`,
    ]);
  }

  const submit = (status: 'acknowledged' | 'resolved') =>
    dispatch(updateRequested({ id: alert.id, payload: { status, note: note.trim() } }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <SeverityBadge severity={alert.severity} />
        <code className="font-mono text-xs text-fg-muted">{alert.rule}</code>
      </div>
      {rule.description(alert.rule) && (
        <p className="text-sm text-fg-soft">{rule.description(alert.rule)}</p>
      )}
      <dl className="grid gap-x-4 gap-y-2 text-sm tablet:grid-cols-[10rem_1fr]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-fg-muted">{label}</dt>
            <dd className="min-w-0 break-words text-fg">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="space-y-1">
        <p className="text-sm font-medium text-fg">{t('detail.evidence')}</p>
        {/* Printed as text: evidence is data, never markup. */}
        <pre className="max-h-60 overflow-auto rounded-lg bg-surface-muted p-3 font-mono text-xs text-fg-soft">
          {JSON.stringify(alert.details, null, 2)}
        </pre>
      </div>

      {alert.status === 'resolved' || !canManage ? (
        alert.note && (
          <div className="space-y-1">
            <p className="text-sm font-medium text-fg">{t('detail.note')}</p>
            <p className="text-sm whitespace-pre-wrap text-fg-soft">{alert.note}</p>
          </div>
        )
      ) : (
        <div className="space-y-3">
          {error && <Alert variant="error">{errorMessage(error)}</Alert>}
          <div className="space-y-1.5">
            <Label htmlFor="security-alert-note">{t('detail.note')}</Label>
            <textarea
              id="security-alert-note"
              rows={3}
              maxLength={NOTE_MAX_LENGTH}
              value={note}
              aria-describedby="security-alert-note-hint"
              onChange={(event) => setNote(event.target.value)}
              className={cn(fieldClassName(false), 'h-auto py-2')}
            />
            <p id="security-alert-note-hint" className="text-xs text-fg-muted">
              {t('detail.noteHint', { max: NOTE_MAX_LENGTH })}
            </p>
          </div>
          <FormActions>
            {alert.status === 'open' && (
              <Button
                variant="secondary"
                loading={submitting}
                onClick={() => submit('acknowledged')}
              >
                <Icon name="eye" size={16} />
                {t('actions.acknowledge')}
              </Button>
            )}
            <Button loading={submitting} onClick={() => submit('resolved')}>
              <Icon name="check" size={16} />
              {t('actions.resolve')}
            </Button>
          </FormActions>
          <p className="text-xs text-fg-muted">{t('detail.resolveHint')}</p>
        </div>
      )}
    </div>
  );
}

/**
 * Security warnings raised by the backend detector (brute force, token reuse, bursts of
 * denied requests...). Open -> acknowledged -> resolved; every change is audited.
 */
export function SecurityAlertsView() {
  const t = useTranslations('securityAlerts');
  const tCommon = useTranslations('common');
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const rule = useRuleText();
  const { items, meta, query, loading, error, summary, update } =
    useAppSelector(selectSecurityAlertsState);
  const canManage = useHasPermission(PERMISSIONS.securityAlerts.manage);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((item) => item.id === selectedId);

  useEffect(() => {
    dispatch(listRequested());
    dispatch(summaryRequested());
  }, [dispatch]);

  const openDetail = (alert: SecurityAlert) => {
    dispatch(updateReset());
    setSelectedId(alert.id);
  };
  const filtered = query.status !== 'active' || query.severity !== '';

  const columns: DataTableColumn<SecurityAlert>[] = [
    {
      key: 'severity',
      header: t('table.severity'),
      cell: (alert) => <SeverityBadge severity={alert.severity} />,
    },
    {
      key: 'rule',
      header: t('table.rule'),
      mobile: 'title',
      cell: (alert) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-fg">{rule.name(alert.rule)}</p>
          <p className="truncate font-mono text-xs text-fg-muted">{alert.rule}</p>
        </div>
      ),
    },
    {
      key: 'subject',
      header: t('table.subject'),
      cell: (alert) => (
        <div className="min-w-0">
          <p className="truncate font-mono text-sm text-fg">
            {alert.subjectLabel ?? alert.subject}
          </p>
          <p className="truncate text-xs text-fg-muted">{t(`subjectType.${alert.subjectType}`)}</p>
        </div>
      ),
    },
    {
      key: 'occurrences',
      header: t('table.occurrences'),
      align: 'right',
      visibleFrom: 'desktop',
      cell: (alert) => <span className="tabular-nums">{format.number(alert.occurrences)}</span>,
    },
    {
      key: 'lastSeen',
      header: t('table.lastSeen'),
      visibleFrom: 'tablet',
      cell: (alert) => (
        <span className="whitespace-nowrap">
          {format.dateTime(new Date(alert.lastSeenAt), { dateStyle: 'medium', timeStyle: 'short' })}
        </span>
      ),
    },
    {
      key: 'status',
      header: t('table.status'),
      cell: (alert) => (
        <Badge tone={STATUS_TONE[alert.status]} dot>
          {t(`status.${alert.status}`)}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">{tCommon('actions')}</span>,
      align: 'right',
      mobile: 'actions',
      cell: (alert) => (
        <Button
          size="sm"
          variant={canManage && alert.status !== 'resolved' ? 'secondary' : 'ghost'}
          aria-label={t('actions.openLabel', { rule: rule.name(alert.rule) })}
          onClick={() => openDetail(alert)}
        >
          {canManage && alert.status !== 'resolved' ? t('actions.handle') : t('actions.view')}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <ul
        className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4"
        aria-label={t('summary.label')}
      >
        {ALERT_SEVERITIES.map((severity) => (
          <li
            key={severity}
            className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-5 shadow-xs"
          >
            <div className="space-y-2">
              <SeverityBadge severity={severity} />
              <p className="text-xs text-fg-muted">{t('summary.active')}</p>
            </div>
            <p className="text-3xl font-semibold tracking-tight text-fg">
              {summary ? format.number(summary.bySeverity[severity]) : '–'}
            </p>
          </li>
        ))}
      </ul>

      {error && <Alert variant="error">{errorMessage(error)}</Alert>}

      <DataTable
        caption={t('table.caption')}
        columns={columns}
        rows={items}
        getRowKey={(alert) => alert.id}
        loading={loading}
        emptyIcon={filtered ? 'search' : 'check-circle'}
        emptyMessage={filtered ? tCommon('noResults') : t('table.empty')}
        emptyDescription={filtered ? tCommon('noResultsHint') : t('table.emptyHint')}
        toolbar={
          <>
            <SelectField
              id="alert-status"
              label={t('filters.status')}
              compact
              className="w-full tablet:w-48"
              value={query.status}
              options={STATUS_FILTERS.map((value) => ({
                value,
                label: t(`filters.statusOption.${value}`),
              }))}
              onChange={(event) => {
                if (isStatusFilter(event.target.value)) {
                  dispatch(statusFilterChanged(event.target.value));
                }
              }}
            />
            <SelectField
              id="alert-severity"
              label={t('filters.severity')}
              compact
              className="w-full tablet:w-48"
              value={query.severity}
              options={[
                { value: '', label: t('filters.allSeverities') },
                ...ALERT_SEVERITIES.map((value) => ({ value, label: t(`severity.${value}`) })),
              ]}
              onChange={(event) => {
                const value = event.target.value;
                dispatch(severityFilterChanged(isSeverity(value) ? value : ''));
              }}
            />
            <div className="tablet:ml-auto tablet:self-end">
              <Button
                variant="secondary"
                size="sm"
                loading={loading}
                onClick={() => {
                  dispatch(listRequested());
                  dispatch(summaryRequested());
                }}
              >
                <Icon name="clock" size={16} />
                {t('actions.refresh')}
              </Button>
            </div>
          </>
        }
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
        open={selected !== undefined && update.savedId !== selected.id}
        size="lg"
        title={selected ? rule.name(selected.rule) : ''}
        closeLabel={tCommon('close')}
        onClose={() => setSelectedId(null)}
      >
        {selected && <AlertDetail key={selected.id} alert={selected} canManage={canManage} />}
      </Modal>
    </div>
  );
}
