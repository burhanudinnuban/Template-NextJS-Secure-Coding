import type { SagaIterator } from 'redux-saga';
import { call, delay, put, race, select, take, takeLeading } from 'redux-saga/effects';
import { currentUserRequested, selectAuthStatus } from '../auth/auth.slice';
import { showSuccess } from '../toast/toast.slice';
import { serviceStatusApi } from './serviceStatus.api';
import {
  browserConnectivityChanged,
  serviceCheckStarted,
  serviceDown,
  serviceRestored,
  serviceRetryRequested,
  serviceSuspected,
} from './serviceStatus.slice';

/** Waits between automatic retries: quick at first, then at most every 30 seconds. */
export const RETRY_DELAYS_MS = [3_000, 5_000, 10_000, 20_000, 30_000] as const;

export function retryDelay(attempt: number): number {
  return RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)] ?? 30_000;
}

/** The browser reported that its network connection is back. */
const cameOnline = (action: unknown) =>
  browserConnectivityChanged.match(action) && action.payload.online;

/** Things that were waiting for the API (the session check of a page that just opened). */
function* resumeAfterOutage(): SagaIterator {
  const authStatus: ReturnType<typeof selectAuthStatus> = yield select(selectAuthStatus);
  if (authStatus === 'loading') {
    yield put(currentUserRequested());
  }
}

/**
 * One request failed suspiciously. Ask the Next.js server whether the backend is reachable:
 *  - yes → it was a one-off error, the feature shows its own error message;
 *  - no  → show the "temporarily unavailable" notice and retry with back-off (or right away
 *          when the user clicks "Try now" / the browser comes back online) until it is back.
 * `takeLeading`: while this runs, further failures do not start a second loop.
 */
export function* handleServiceSuspected(): SagaIterator {
  yield put(serviceCheckStarted());
  const upNow: boolean = yield call(serviceStatusApi.isBackendUp);
  if (upNow) {
    yield put(serviceRestored());
    yield call(resumeAfterOutage);
    return;
  }

  for (let attempt = 0; ; attempt += 1) {
    const wait = retryDelay(attempt);
    yield put(serviceDown({ nextRetryAt: Date.now() + wait }));
    yield race({
      timer: delay(wait),
      retry: take(serviceRetryRequested.type),
      online: take(cameOnline),
    });
    yield put(serviceCheckStarted());
    const up: boolean = yield call(serviceStatusApi.isBackendUp);
    if (up) {
      break;
    }
  }

  yield put(serviceRestored());
  yield put(showSuccess('serviceStatus.restored'));
  yield call(resumeAfterOutage);
}

export function* serviceStatusSaga(): SagaIterator {
  yield takeLeading(serviceSuspected.type, handleServiceSuspected);
}
