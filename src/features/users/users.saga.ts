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
import { rolesApi } from '../roles/roles.api';
import { showError, showSuccess } from '../toast/toast.slice';
import { usersApi } from './users.api';
import {
  actionFailed,
  assignableRolesLoaded,
  assignableRolesRequested,
  createFailed,
  createRequested,
  createSucceeded,
  deleteRequested,
  deleteSucceeded,
  mfaResetRequested,
  mfaResetSucceeded,
  editFailed,
  editRequested,
  editSucceeded,
  listFailed,
  listLoaded,
  listRequested,
  pageChanged,
  roleFilterChanged,
  searchChanged,
  selectUsersQuery,
  updateRequested,
  updateSucceeded,
} from './users.slice';
import type { RoleSummary, User, UsersQuery } from './users.types';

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
    yield put(showSuccess('users.toast.created'));
  } catch (error) {
    yield put(createFailed(toApiError(error)));
  }
}

export function* handleUpdate(action: ReturnType<typeof updateRequested>): SagaIterator {
  const { id, changes } = action.payload;
  try {
    const user: User = yield call(usersApi.update, id, changes);
    yield put(updateSucceeded(user));
    yield put(showSuccess(user.isActive ? 'users.toast.activated' : 'users.toast.deactivated'));
  } catch (error) {
    yield put(actionFailed(id));
    yield put(showError(toApiError(error)));
  }
}

export function* handleEdit(action: ReturnType<typeof editRequested>): SagaIterator {
  const { id, changes } = action.payload;
  try {
    const user: User = yield call(usersApi.update, id, changes);
    yield put(editSucceeded(user));
    yield put(showSuccess('users.toast.updated'));
  } catch (error) {
    yield put(editFailed(toApiError(error)));
  }
}

export function* loadAssignableRoles(): SagaIterator {
  try {
    const roles: RoleSummary[] = yield call(rolesApi.assignable);
    yield put(assignableRolesLoaded(roles));
  } catch {
    yield put(assignableRolesLoaded([]));
  }
}

export function* handleDelete(action: ReturnType<typeof deleteRequested>): SagaIterator {
  try {
    yield call(usersApi.remove, action.payload);
    yield put(deleteSucceeded(action.payload));
    yield put(showSuccess('users.toast.deleted'));
  } catch (error) {
    yield put(actionFailed(action.payload));
    yield put(showError(toApiError(error)));
  }
}

export function* handleMfaReset(action: ReturnType<typeof mfaResetRequested>): SagaIterator {
  try {
    yield call(usersApi.resetMfa, action.payload);
    yield put(mfaResetSucceeded(action.payload));
    yield put(showSuccess('users.toast.mfaReset'));
  } catch (error) {
    yield put(actionFailed(action.payload));
    yield put(showError(toApiError(error)));
  }
}

export function* usersSaga(): SagaIterator {
  yield takeLatest(listRequested.type, loadUsers);
  yield takeLatest([pageChanged.type, roleFilterChanged.type], reload);
  yield takeLatest(assignableRolesRequested.type, loadAssignableRoles);
  yield takeLeading(editRequested.type, handleEdit);
  // Wait until the user stops typing for 400 ms before searching (fewer API calls).
  yield debounce(400, searchChanged.type, reload);
  yield takeLeading(createRequested.type, handleCreate);
  yield takeEvery(updateRequested.type, handleUpdate);
  yield takeEvery(deleteRequested.type, handleDelete);
  yield takeEvery(mfaResetRequested.type, handleMfaReset);
  yield takeEvery([createSucceeded.type, deleteSucceeded.type], reload);
}
