import type { SagaIterator } from 'redux-saga';
import { call, put, select, takeLatest, takeLeading } from 'redux-saga/effects';
import { type Paginated, toApiError } from '@/lib/api';
import { showSuccess } from '../toast/toast.slice';
import { securityAlertsApi } from './securityAlerts.api';
import {
  listFailed,
  listLoaded,
  listRequested,
  pageChanged,
  selectSecurityAlertsQuery,
  severityFilterChanged,
  statusFilterChanged,
  summaryLoaded,
  summaryRequested,
  updateFailed,
  updateRequested,
  updateSucceeded,
} from './securityAlerts.slice';
import type {
  SecurityAlert,
  SecurityAlertSummary,
  SecurityAlertsQuery,
} from './securityAlerts.types';

export function* loadAlerts(): SagaIterator {
  try {
    const query: SecurityAlertsQuery = yield select(selectSecurityAlertsQuery);
    const result: Paginated<SecurityAlert> = yield call(securityAlertsApi.list, query);
    yield put(listLoaded(result));
  } catch (error) {
    yield put(listFailed(toApiError(error)));
  }
}

export function* loadSummary(): SagaIterator {
  try {
    const summary: SecurityAlertSummary = yield call(securityAlertsApi.summary);
    yield put(summaryLoaded(summary));
  } catch {
    // The figures are a convenience: the list shows the error if the API is down.
  }
}

function* reload(): SagaIterator {
  yield put(listRequested());
}

function* reloadAll(): SagaIterator {
  yield put(listRequested());
  yield put(summaryRequested());
}

export function* handleUpdate(action: ReturnType<typeof updateRequested>): SagaIterator {
  const { id, payload } = action.payload;
  try {
    const alert: SecurityAlert = yield call(securityAlertsApi.update, id, payload);
    yield put(updateSucceeded(alert));
    yield put(
      showSuccess(
        payload.status === 'resolved'
          ? 'securityAlerts.toast.resolved'
          : 'securityAlerts.toast.acknowledged',
      ),
    );
  } catch (error) {
    yield put(updateFailed(toApiError(error)));
  }
}

export function* securityAlertsSaga(): SagaIterator {
  yield takeLatest(listRequested.type, loadAlerts);
  yield takeLatest(summaryRequested.type, loadSummary);
  yield takeLatest(
    [statusFilterChanged.type, severityFilterChanged.type, pageChanged.type],
    reload,
  );
  yield takeLeading(updateRequested.type, handleUpdate);
  yield takeLatest(updateSucceeded.type, reloadAll);
}
