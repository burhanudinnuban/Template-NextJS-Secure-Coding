import { call, put } from 'redux-saga/effects';
import { toApiError } from '@/lib/api';
import { showSuccess } from '../toast/toast.slice';
import { securityAlertsApi, toAlertParams } from './securityAlerts.api';
import { handleUpdate } from './securityAlerts.saga';
import {
  initialSecurityAlertsState,
  listLoaded,
  securityAlertsReducer,
  severityFilterChanged,
  updateFailed,
  updateRequested,
  updateSucceeded,
} from './securityAlerts.slice';
import type { SecurityAlert } from './securityAlerts.types';

const alert: SecurityAlert = {
  id: 'a1',
  rule: 'auth.token-reuse',
  severity: 'critical',
  status: 'open',
  subjectType: 'user',
  subject: 'u1',
  subjectLabel: 'budi@example.com',
  details: { ip: '203.0.113.7' },
  occurrences: 1,
  firstSeenAt: '2026-12-16T10:00:00.000Z',
  lastSeenAt: '2026-12-16T10:00:00.000Z',
  handledBy: null,
  handledByName: null,
  handledAt: null,
  note: null,
};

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

describe('toAlertParams', () => {
  const base = { page: 2, limit: 20, severity: '' as const };

  it('maps the status filter to the API parameters', () => {
    expect(toAlertParams({ ...base, status: 'active' })).toEqual({
      page: 2,
      limit: 20,
      active: 'true',
    });
    expect(toAlertParams({ ...base, status: 'resolved' })).toMatchObject({ status: 'resolved' });
    expect(toAlertParams({ ...base, status: 'all' })).toEqual({ page: 2, limit: 20 });
    expect(toAlertParams({ ...base, status: 'all', severity: 'high' })).toMatchObject({
      severity: 'high',
    });
  });
});

describe('security alerts', () => {
  it('acknowledges an alert and confirms it', () => {
    const payload = { status: 'acknowledged' as const, note: 'Looking into it' };
    const saga = handleUpdate(updateRequested({ id: 'a1', payload }));
    const updated = { ...alert, status: 'acknowledged' as const };

    expect(saga.next().value).toEqual(call(securityAlertsApi.update, 'a1', payload));
    expect(saga.next(updated).value).toEqual(put(updateSucceeded(updated)));
    expect(saga.next().value).toEqual(
      toastEffect(showSuccess('securityAlerts.toast.acknowledged')),
    );
    expect(saga.next().done).toBe(true);
  });

  it('keeps the dialog open with the error when the update fails', () => {
    const saga = handleUpdate(updateRequested({ id: 'a1', payload: { status: 'resolved' } }));
    saga.next();
    const error = new Error('conflict');

    expect(saga.throw(error).value).toEqual(put(updateFailed(toApiError(error))));
  });

  it('replaces the updated alert in the list', () => {
    const listed = securityAlertsReducer(
      initialSecurityAlertsState,
      listLoaded({ items: [alert], meta: { page: 1, limit: 20, total: 1, totalPages: 1 } }),
    );
    const resolved = { ...alert, status: 'resolved' as const, note: 'Done' };

    const state = securityAlertsReducer(listed, updateSucceeded(resolved));

    expect(state.items[0]).toEqual(resolved);
    expect(state.update).toEqual({ submitting: false, error: null, savedId: 'a1' });
  });

  it('goes back to the first page when a filter changes', () => {
    const state = securityAlertsReducer(
      { ...initialSecurityAlertsState, query: { ...initialSecurityAlertsState.query, page: 4 } },
      severityFilterChanged('critical'),
    );

    expect(state.query).toMatchObject({ page: 1, severity: 'critical' });
  });
});
