import type { SagaIterator } from 'redux-saga';
import { call, debounce, put, select, takeLatest, takeLeading } from 'redux-saga/effects';
import { type Paginated, toApiError } from '@/lib/api';
import { saveBlob } from '@/lib/utils';
import { showError, showSuccess } from '../toast/toast.slice';
import { auditLogsApi } from './auditLogs.api';
import {
  actorFilterChanged,
  exportFinished,
  exportRequested,
  filtersChanged,
  filtersReset,
  integrityFailed,
  integrityLoaded,
  integrityRequested,
  listFailed,
  listLoaded,
  listRequested,
  pageChanged,
  selectAuditFilters,
  selectAuditQuery,
} from './auditLogs.slice';
import type {
  AuditIntegrityReport,
  AuditLog,
  AuditLogFilters,
  AuditLogsQuery,
} from './auditLogs.types';

export function* loadAuditLogs(): SagaIterator {
  try {
    const query: AuditLogsQuery = yield select(selectAuditQuery);
    const filters: AuditLogFilters = yield select(selectAuditFilters);
    const result: Paginated<AuditLog> = yield call(auditLogsApi.list, query, filters);
    yield put(listLoaded(result));
  } catch (error) {
    yield put(listFailed(toApiError(error)));
  }
}

function* reload(): SagaIterator {
  yield put(listRequested());
}

export function* handleExport(): SagaIterator {
  try {
    const filters: AuditLogFilters = yield select(selectAuditFilters);
    const blob: Blob = yield call(auditLogsApi.exportCsv, filters);
    const day = new Date().toISOString().slice(0, 10);
    yield call(saveBlob, blob, `audit-logs-${day}.csv`);
    yield put(showSuccess('auditLogs.toast.exported'));
  } catch (error) {
    yield put(showError(toApiError(error)));
  } finally {
    yield put(exportFinished());
  }
}

export function* handleIntegrity(): SagaIterator {
  try {
    const report: AuditIntegrityReport = yield call(auditLogsApi.verifyIntegrity);
    yield put(integrityLoaded(report));
  } catch (error) {
    yield put(integrityFailed(toApiError(error)));
  }
}

export function* auditLogsSaga(): SagaIterator {
  yield takeLatest(listRequested.type, loadAuditLogs);
  yield takeLatest([pageChanged.type, filtersReset.type, actorFilterChanged.type], reload);
  // Typing in a filter: wait until the user pauses (fewer API calls).
  yield debounce(400, filtersChanged.type, reload);
  yield takeLeading(exportRequested.type, handleExport);
  yield takeLeading(integrityRequested.type, handleIntegrity);
}
