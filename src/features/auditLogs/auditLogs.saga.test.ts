import { call, put, select } from 'redux-saga/effects';
import { toApiError } from '@/lib/api';
import { saveBlob } from '@/lib/utils';
import { showError, showSuccess } from '../toast/toast.slice';
import { auditLogsApi, toAuditParams } from './auditLogs.api';
import { handleExport, handleIntegrity } from './auditLogs.saga';
import {
  actorFilterChanged,
  auditLogsReducer,
  emptyAuditFilters,
  exportFinished,
  filtersChanged,
  filtersReset,
  initialAuditLogsState,
  integrityLoaded,
  pageChanged,
  selectAuditFilters,
} from './auditLogs.slice';
import type { AuditIntegrityReport } from './auditLogs.types';

/** Toasts get a random id: compare everything else. */
const toastEffect = (action: { type: string; payload: object }): unknown =>
  expect.objectContaining({
    payload: expect.objectContaining({
      action: expect.objectContaining({
        type: action.type,
        payload: expect.objectContaining({ ...action.payload, id: expect.any(String) }),
      }),
    }),
  });

describe('toAuditParams', () => {
  it('sends only the filters that are set, trimmed', () => {
    expect(toAuditParams(emptyAuditFilters)).toEqual({});
    expect(
      toAuditParams({
        ...emptyAuditFilters,
        action: 'user.created',
        ip: ' 10.0.0.1 ',
        targetId: ' ',
      }),
    ).toEqual({ action: 'user.created', ip: '10.0.0.1' });
  });

  it('converts the local date-time fields to ISO 8601 and drops invalid ones', () => {
    const params = toAuditParams({
      ...emptyAuditFilters,
      from: '2026-12-01T08:30',
      to: 'not-a-date',
    });

    expect(params.from).toBe(new Date('2026-12-01T08:30').toISOString());
    expect(params).not.toHaveProperty('to');
  });
});

describe('audit logs slice', () => {
  it('goes back to the first page when a filter changes', () => {
    const onPage3 = auditLogsReducer(initialAuditLogsState, pageChanged(3));

    expect(auditLogsReducer(onPage3, filtersChanged({ action: 'auth.logout' })).query.page).toBe(1);
  });

  it('filters by actor and resets every filter', () => {
    const byActor = auditLogsReducer(
      initialAuditLogsState,
      actorFilterChanged({ id: 'user-1', label: 'Budi' }),
    );
    expect(byActor).toMatchObject({ actorLabel: 'Budi', filters: { actorId: 'user-1' } });

    const reset = auditLogsReducer(byActor, filtersReset());
    expect(reset).toMatchObject({ actorLabel: null, filters: emptyAuditFilters });
  });
});

describe('audit logs saga', () => {
  it('exports the filtered records as a CSV download', () => {
    const saga = handleExport();
    const filters = { ...emptyAuditFilters, action: 'user.created' };
    const blob = new Blob(['a,b']);

    expect(saga.next().value).toEqual(select(selectAuditFilters));
    expect(saga.next(filters).value).toEqual(call(auditLogsApi.exportCsv, filters));
    const download = saga.next(blob).value as ReturnType<typeof call>;
    expect(download.payload.fn).toBe(saveBlob);
    expect(download.payload.args[1]).toMatch(/^audit-logs-\d{4}-\d{2}-\d{2}\.csv$/);
    expect(saga.next().value).toEqual(toastEffect(showSuccess('auditLogs.toast.exported')));
    expect(saga.next().value).toEqual(put(exportFinished()));
    expect(saga.next().done).toBe(true);
  });

  it('shows the error of a failed export and frees the button', () => {
    const saga = handleExport();
    saga.next();
    const error = new Error('denied');

    expect(saga.throw(error).value).toEqual(toastEffect(showError(toApiError(error))));
    expect(saga.next().value).toEqual(put(exportFinished()));
  });

  it('verifies the integrity chain', () => {
    const saga = handleIntegrity();
    const report = { valid: true } as AuditIntegrityReport;

    expect(saga.next().value).toEqual(call(auditLogsApi.verifyIntegrity));
    expect(saga.next(report).value).toEqual(put(integrityLoaded(report)));
  });
});
