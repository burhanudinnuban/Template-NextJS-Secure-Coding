import type { SagaIterator } from 'redux-saga';
import { call, put, select, takeLatest } from 'redux-saga/effects';
import { toApiError } from '@/lib/api';
import { analyticsApi, browserTimeZone, trafficQuery } from './analytics.api';
import {
  rangeChanged,
  reportFailed,
  reportLoaded,
  reportRequested,
  selectTrafficRange,
} from './analytics.slice';
import type { ApiTrafficReport, TrafficRange } from './analytics.types';

export function* loadReport(): SagaIterator {
  try {
    const range: TrafficRange = yield select(selectTrafficRange);
    const now: number = yield call(Date.now);
    const timezone: string = yield call(browserTimeZone);
    const report: ApiTrafficReport = yield call(
      analyticsApi.apiTraffic,
      trafficQuery(range, now, timezone),
    );
    yield put(reportLoaded(report));
  } catch (error) {
    yield put(reportFailed(toApiError(error)));
  }
}

export function* analyticsSaga(): SagaIterator {
  // takeLatest: a newer range cancels the request of the previous one.
  yield takeLatest([reportRequested.type, rangeChanged.type], loadReport);
}
