import { call, put, select } from 'redux-saga/effects';
import { currentUserRequested, selectAuthStatus } from '../auth/auth.slice';
import { serviceStatusApi } from './serviceStatus.api';
import { handleServiceSuspected, retryDelay } from './serviceStatus.saga';
import {
  browserConnectivityChanged,
  initialServiceStatusState,
  serviceCheckStarted,
  serviceDown,
  serviceNoticeDismissed,
  serviceRestored,
  serviceStatusReducer,
} from './serviceStatus.slice';

describe('serviceStatus saga', () => {
  it('treats a one-off failure as nothing when the backend answers', () => {
    const saga = handleServiceSuspected();

    expect(saga.next().value).toEqual(put(serviceCheckStarted()));
    expect(saga.next().value).toEqual(call(serviceStatusApi.isBackendUp));
    expect(saga.next(true).value).toEqual(put(serviceRestored()));
    // Resumes whatever was waiting (no "restored" toast: nothing was shown).
    expect(saga.next().value).toMatchObject({ type: 'CALL' });
    expect(saga.next().done).toBe(true);
  });

  it('shows the notice, retries until the backend is back, then confirms it', () => {
    const saga = handleServiceSuspected();
    saga.next(); // checking
    saga.next(); // probe
    const down = saga.next(false).value as ReturnType<typeof put>;
    expect(down).toMatchObject({ type: 'PUT', payload: { action: { type: serviceDown.type } } });

    expect(saga.next().value).toMatchObject({ type: 'RACE' });
    expect(saga.next().value).toEqual(put(serviceCheckStarted()));
    expect(saga.next().value).toEqual(call(serviceStatusApi.isBackendUp));
    // Still down: waits again (next back-off step).
    expect(saga.next(false).value).toMatchObject({ type: 'PUT' });
    expect(saga.next().value).toMatchObject({ type: 'RACE' });
    saga.next(); // checking
    saga.next(); // probe

    expect(saga.next(true).value).toEqual(put(serviceRestored()));
    expect(saga.next().value).toMatchObject({
      type: 'PUT',
      payload: { action: { payload: { tone: 'success', messageKey: 'serviceStatus.restored' } } },
    });
    const resume = saga.next().value as ReturnType<typeof call>;
    expect(resume).toMatchObject({ type: 'CALL' });
    expect(saga.next().done).toBe(true);
  });

  it('reloads the session that was waiting for the API', () => {
    const saga = handleServiceSuspected();
    saga.next();
    saga.next();
    saga.next(true);
    const resume = saga.next().value as { payload: { fn: () => Generator } };
    const inner = resume.payload.fn();

    expect(inner.next().value).toEqual(select(selectAuthStatus));
    expect(inner.next('loading').value).toEqual(put(currentUserRequested()));
  });

  it('backs off from 3 seconds up to 30 seconds', () => {
    expect([0, 1, 2, 3, 4, 10].map(retryDelay)).toEqual([
      3_000, 5_000, 10_000, 20_000, 30_000, 30_000,
    ]);
  });
});

describe('serviceStatus slice', () => {
  it('goes online → checking → down → (dismissed) → online', () => {
    let state = serviceStatusReducer(initialServiceStatusState, serviceCheckStarted());
    expect(state.status).toBe('checking');

    state = serviceStatusReducer(state, serviceDown({ nextRetryAt: 1_000 }));
    expect(state).toMatchObject({ status: 'down', nextRetryAt: 1_000, retrying: false });

    state = serviceStatusReducer(state, serviceCheckStarted());
    expect(state).toMatchObject({ status: 'down', retrying: true });

    state = serviceStatusReducer(state, serviceNoticeDismissed());
    state = serviceStatusReducer(state, browserConnectivityChanged({ online: false }));
    state = serviceStatusReducer(state, serviceRestored());
    expect(state).toEqual({ ...initialServiceStatusState, browserOffline: true });
  });
});
