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
import { toApiError } from '@/lib/http/errors';
import type { Paginated } from '@/lib/http/types';
import { usersApi } from './api';
import { selectUsersQuery } from './selectors';
import {
  actionFailed,
  createFailed,
  createRequested,
  createSucceeded,
  deleteRequested,
  deleteSucceeded,
  listFailed,
  listLoaded,
  listRequested,
  pageChanged,
  searchChanged,
  updateRequested,
  updateSucceeded,
} from './slice';
import type { User, UsersQuery } from './types';

export function* loadUsers(): SagaIterator {
  try {
    const query: UsersQuery = yield select(selectUsersQuery);
    const result: Paginated<User> = yield call(usersApi.list, query);
    yield put(listLoaded(result));
  } catch (error) {
    yield put(listFailed(toApiError(error)));
  }
}

function* reload(): SagaIterator {
  yield put(listRequested());
}

export function* handleCreate(action: ReturnType<typeof createRequested>): SagaIterator {
  try {
    const user: User = yield call(usersApi.create, action.payload);
    yield put(createSucceeded(user));
  } catch (error) {
    yield put(createFailed(toApiError(error)));
  }
}

export function* handleUpdate(action: ReturnType<typeof updateRequested>): SagaIterator {
  const { id, changes } = action.payload;
  try {
    const user: User = yield call(usersApi.update, id, changes);
    yield put(updateSucceeded(user));
  } catch (error) {
    yield put(actionFailed({ id, error: toApiError(error) }));
  }
}

export function* handleDelete(action: ReturnType<typeof deleteRequested>): SagaIterator {
  try {
    yield call(usersApi.remove, action.payload);
    yield put(deleteSucceeded(action.payload));
  } catch (error) {
    yield put(actionFailed({ id: action.payload, error: toApiError(error) }));
  }
}

export function* usersSaga(): SagaIterator {
  yield takeLatest(listRequested.type, loadUsers);
  yield takeLatest(pageChanged.type, reload);
  // Wait until the user stops typing for 400 ms before searching (fewer API calls).
  yield debounce(400, searchChanged.type, reload);
  yield takeLeading(createRequested.type, handleCreate);
  yield takeEvery(updateRequested.type, handleUpdate);
  yield takeEvery(deleteRequested.type, handleDelete);
  yield takeEvery([createSucceeded.type, deleteSucceeded.type], reload);
}
