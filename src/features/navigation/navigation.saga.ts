import type { SagaIterator } from 'redux-saga';
import { call, put, takeLatest } from 'redux-saga/effects';
import { currentUserLoaded, loginSucceeded } from '../auth/auth.slice';
import { navigationApi } from './navigation.api';
import { navigationFailed, navigationLoaded, navigationRequested } from './navigation.slice';
import type { MenuNode } from './navigation.types';

export function* loadNavigation(): SagaIterator {
  try {
    const items: MenuNode[] = yield call(navigationApi.dashboard);
    yield put(navigationLoaded(items));
  } catch {
    yield put(navigationFailed());
  }
}

/**
 * The menu depends on the user's roles and permissions, so it is (re)loaded whenever they
 * may have changed: after sign-in, after the profile was (re)loaded, and on demand
 * (e.g. after an administrator edited the menus).
 */
export function* navigationSaga(): SagaIterator {
  yield takeLatest(
    [navigationRequested.type, loginSucceeded.type, currentUserLoaded.type],
    loadNavigation,
  );
}
