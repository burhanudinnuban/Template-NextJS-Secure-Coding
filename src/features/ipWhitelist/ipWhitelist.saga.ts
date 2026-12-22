import type { SagaIterator } from 'redux-saga';
import {
  call,
  debounce,
  put,
  select,
  takeEvery,
  takeLatest,
  takeLeading,
} from 'redux-saga/effects';
import { type Paginated, toApiError } from '@/lib/api';
import { showError, showSuccess } from '../toast/toast.slice';
import { ipWhitelistApi } from './ipWhitelist.api';
import {
  actionFailed,
  currentLoaded,
  currentRequested,
  deleteRequested,
  deleteSucceeded,
  listFailed,
  listLoaded,
  listRequested,
  pageChanged,
  saveFailed,
  saveRequested,
  saveSucceeded,
  searchChanged,
  selectIpWhitelistQuery,
  toggleRequested,
  toggleSucceeded,
} from './ipWhitelist.slice';
import type { CurrentIpAccess, IpWhitelistEntry, IpWhitelistQuery } from './ipWhitelist.types';

export function* loadIpWhitelist(): SagaIterator {
  try {
    const query: IpWhitelistQuery = yield select(selectIpWhitelistQuery);
    const result: Paginated<IpWhitelistEntry> = yield call(ipWhitelistApi.list, query);
    yield put(listLoaded(result));
  } catch (error) {
    yield put(listFailed(toApiError(error)));
  }
}

export function* loadCurrent(): SagaIterator {
  try {
    const current: CurrentIpAccess = yield call(ipWhitelistApi.current);
    yield put(currentLoaded(current));
  } catch {
    yield put(currentLoaded(null));
  }
}

/** After any change: the list and "how am I allowed" may both have changed. */
function* reloadAll(): SagaIterator {
  yield put(listRequested());
  yield put(currentRequested());
}

function* reload(): SagaIterator {
  yield put(listRequested());
}

export function* handleSave(action: ReturnType<typeof saveRequested>): SagaIterator {
  const { id, payload } = action.payload;
  try {
    const entry: IpWhitelistEntry = id
      ? yield call(ipWhitelistApi.update, id, payload)
      : yield call(ipWhitelistApi.create, payload);
    yield put(saveSucceeded(entry));
    yield put(showSuccess(id ? 'ipWhitelist.toast.updated' : 'ipWhitelist.toast.created'));
  } catch (error) {
    yield put(saveFailed(toApiError(error)));
  }
}

export function* handleToggle(action: ReturnType<typeof toggleRequested>): SagaIterator {
  const { id, isActive } = action.payload;
  try {
    const entry: IpWhitelistEntry = yield call(ipWhitelistApi.update, id, { isActive });
    yield put(toggleSucceeded(entry));
    yield put(
      showSuccess(entry.isActive ? 'ipWhitelist.toast.activated' : 'ipWhitelist.toast.deactivated'),
    );
  } catch (error) {
    yield put(actionFailed(id));
    yield put(showError(toApiError(error)));
  }
}

export function* handleDelete(action: ReturnType<typeof deleteRequested>): SagaIterator {
  try {
    yield call(ipWhitelistApi.remove, action.payload);
    yield put(deleteSucceeded(action.payload));
    yield put(showSuccess('ipWhitelist.toast.deleted'));
  } catch (error) {
    yield put(actionFailed(action.payload));
    yield put(showError(toApiError(error)));
  }
}

export function* ipWhitelistSaga(): SagaIterator {
  yield takeLatest(listRequested.type, loadIpWhitelist);
  yield takeLatest(currentRequested.type, loadCurrent);
  yield takeLatest(pageChanged.type, reload);
  // Wait until the user stops typing for 400 ms before searching (fewer API calls).
  yield debounce(400, searchChanged.type, reload);
  yield takeLeading(saveRequested.type, handleSave);
  yield takeEvery(toggleRequested.type, handleToggle);
  yield takeEvery(deleteRequested.type, handleDelete);
  yield takeEvery([saveSucceeded.type, toggleSucceeded.type, deleteSucceeded.type], reloadAll);
}
