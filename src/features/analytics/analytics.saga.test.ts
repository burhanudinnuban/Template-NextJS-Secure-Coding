import { call, put, select } from 'redux-saga/effects';
import { toApiError } from '@/lib/api';
import { analyticsApi, browserTimeZone, trafficQuery } from './analytics.api';
import { loadReport } from './analytics.saga';
import {
  analyticsReducer,
  initialAnalyticsState,
  rangeChanged,
  reportFailed,
  reportLoaded,
  selectTrafficRange,
} from './analytics.slice';
import type { ApiTrafficReport } from './analytics.types';

const NOW = Date.parse('2026-12-16T10:00:00.000Z');

describe('trafficQuery', () => {
  it('ends the period now', () => {
    expect(trafficQuery('24h', NOW, 'Asia/Jakarta')).toEqual({
      from: '2026-12-15T10:00:00.000Z',
      to: '2026-12-16T10:00:00.000Z',
      timezone: 'Asia/Jakarta',
    });
    expect(trafficQuery('30d', NOW, 'UTC').from).toBe('2026-11-16T10:00:00.000Z');
  });
});

describe('analytics saga', () => {
  it('loads the report of the selected range in the browser time zone', () => {
    const saga = loadReport();
    const report = { interval: 'day' } as ApiTrafficReport;

    expect(saga.next().value).toEqual(select(selectTrafficRange));
    expect(saga.next('7d').value).toEqual(call(Date.now));
    expect(saga.next(NOW).value).toEqual(call(browserTimeZone));
    expect(saga.next('Asia/Jakarta').value).toEqual(
      call(analyticsApi.apiTraffic, trafficQuery('7d', NOW, 'Asia/Jakarta')),
    );
    expect(saga.next(report).value).toEqual(put(reportLoaded(report)));
    expect(saga.next().done).toBe(true);
  });

  it('reports a failure', () => {
    const saga = loadReport();
    saga.next();
    const error = new Error('down');

    expect(saga.throw(error).value).toEqual(put(reportFailed(toApiError(error))));
  });

  it('keeps the previous report on screen while the next range loads', () => {
    const loaded = analyticsReducer(
      initialAnalyticsState,
      reportLoaded({ interval: 'hour' } as ApiTrafficReport),
    );
    const next = analyticsReducer(loaded, rangeChanged('30d'));

    expect(next).toMatchObject({ range: '30d', loading: true, report: { interval: 'hour' } });
  });
});
