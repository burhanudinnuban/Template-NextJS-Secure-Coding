import type { SagaIterator } from 'redux-saga';
import { call, put, takeEvery, takeLatest, takeLeading } from 'redux-saga/effects';
import { toApiError } from '@/lib/api';
import { showError, showSuccess } from '../toast/toast.slice';
import { currentUserRefreshRequested } from '../auth/auth.slice';
import { rolesApi } from './roles.api';
import {
  deleteFailed,
  deleteRequested,
  deleteSucceeded,
  permissionGroupsLoaded,
  rolesFailed,
  rolesLoaded,
  rolesRequested,
  saveFailed,
  saveRequested,
  saveSucceeded,
} from './roles.slice';
import type { PermissionGroup, Role } from './roles.types';

export function* loadRoles(): SagaIterator {
  try {
    const roles: Role[] = yield call(rolesApi.list);
    yield put(rolesLoaded(roles));
    const groups: PermissionGroup[] = yield call(rolesApi.permissions);
    yield put(permissionGroupsLoaded(groups));
  } catch (error) {
    yield put(rolesFailed(toApiError(error)));
  }
}

export function* handleSave(action: ReturnType<typeof saveRequested>): SagaIterator {
  try {
    const command = action.payload;
    const role: Role =
      command.id === null
        ? yield call(rolesApi.create, command.payload)
        : yield call(rolesApi.update, command.id, command.payload);
    yield put(saveSucceeded(role));
    yield put(showSuccess(command.id === null ? 'roles.toast.created' : 'roles.toast.updated'));
  } catch (error) {
    yield put(saveFailed(toApiError(error)));
  }
}

export function* handleDelete(action: ReturnType<typeof deleteRequested>): SagaIterator {
  try {
    yield call(rolesApi.remove, action.payload);
    yield put(deleteSucceeded(action.payload));
    yield put(showSuccess('roles.toast.deleted'));
  } catch (error) {
    yield put(deleteFailed(action.payload));
    yield put(showError(toApiError(error)));
  }
}

/** A role change can change the current user's own permissions (and therefore the menu). */
function* afterChange(): SagaIterator {
  yield put(rolesRequested());
  yield put(currentUserRefreshRequested());
}

export function* rolesSaga(): SagaIterator {
  yield takeLatest(rolesRequested.type, loadRoles);
  yield takeLeading(saveRequested.type, handleSave);
  yield takeEvery(deleteRequested.type, handleDelete);
  yield takeEvery([saveSucceeded.type, deleteSucceeded.type], afterChange);
}
