import type { SagaIterator } from 'redux-saga';
import { call, put, takeLatest, takeLeading } from 'redux-saga/effects';
import { toApiError } from '@/lib/http/errors';
import { authApi } from './api';
import {
  currentUserFailed,
  currentUserLoaded,
  currentUserRequested,
  loginFailed,
  loginRequested,
  loginSucceeded,
  logoutRequested,
  passwordChangeFailed,
  passwordChangeRequested,
  signedOut,
} from './slice';
import type { AuthSession, User } from './types';

export function* handleLogin(action: ReturnType<typeof loginRequested>): SagaIterator {
  try {
    const session: AuthSession = yield call(authApi.login, action.payload);
    yield put(loginSucceeded(session.user));
  } catch (error) {
    yield put(loginFailed(toApiError(error)));
  }
}

export function* handleLoadCurrentUser(): SagaIterator {
  try {
    const user: User = yield call(authApi.me);
    yield put(currentUserLoaded(user));
  } catch {
    yield put(currentUserFailed());
  }
}

export function* handleLogout(): SagaIterator {
  try {
    yield call(authApi.logout);
  } catch {
    // Even if the request fails, the local session state is cleared below.
  }
  yield put(signedOut('logout'));
}

export function* handleChangePassword(
  action: ReturnType<typeof passwordChangeRequested>,
): SagaIterator {
  try {
    yield call(authApi.changePassword, action.payload);
    // The backend revoked every session — the user has to sign in again.
    yield put(signedOut('password-changed'));
  } catch (error) {
    yield put(passwordChangeFailed(toApiError(error)));
  }
}

/**
 * Watchers.
 *  - takeLeading: ignores repeated submits while the first one is still running.
 *  - takeLatest: cancels the previous call when a new one starts.
 * Always use the `.type` string as pattern (an action creator would match every action).
 */
export function* authSaga(): SagaIterator {
  yield takeLeading(loginRequested.type, handleLogin);
  yield takeLatest(currentUserRequested.type, handleLoadCurrentUser);
  yield takeLeading(logoutRequested.type, handleLogout);
  yield takeLeading(passwordChangeRequested.type, handleChangePassword);
}
