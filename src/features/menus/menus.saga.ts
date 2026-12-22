import type { SagaIterator } from 'redux-saga';
import { all, call, put, takeEvery, takeLatest, takeLeading } from 'redux-saga/effects';
import { toApiError } from '@/lib/api';
import { showError, showSuccess } from '../toast/toast.slice';
import type { RoleSummary } from '../auth/auth.types';
import { navigationRequested } from '../navigation/navigation.slice';
import { rolesApi } from '../roles/roles.api';
import type { PermissionGroup } from '../roles/roles.types';
import { menusApi } from './menus.api';
import {
  deleteFailed,
  deleteRequested,
  deleteSucceeded,
  editorOptionsLoaded,
  menusFailed,
  menusLoaded,
  menusRequested,
  saveFailed,
  saveRequested,
  saveSucceeded,
} from './menus.slice';
import type { Menu } from './menus.types';

export function* loadMenus(): SagaIterator {
  try {
    const menus: Menu[] = yield call(menusApi.list);
    yield put(menusLoaded(menus));
  } catch (error) {
    yield put(menusFailed(toApiError(error)));
    return;
  }
  try {
    const [roleOptions, permissionGroups]: [RoleSummary[], PermissionGroup[]] = yield all([
      call(rolesApi.options),
      call(rolesApi.permissions),
    ]);
    yield put(editorOptionsLoaded({ roleOptions, permissionGroups }));
  } catch {
    // Read-only users (menus.read without menus.manage) do not need the editor options.
  }
}

export function* handleSave(action: ReturnType<typeof saveRequested>): SagaIterator {
  try {
    const command = action.payload;
    const menu: Menu =
      command.id === null
        ? yield call(menusApi.create, command.payload)
        : yield call(menusApi.update, command.id, command.payload);
    yield put(saveSucceeded(menu));
    yield put(showSuccess(command.id === null ? 'menus.toast.created' : 'menus.toast.updated'));
  } catch (error) {
    yield put(saveFailed(toApiError(error)));
  }
}

export function* handleDelete(action: ReturnType<typeof deleteRequested>): SagaIterator {
  try {
    yield call(menusApi.remove, action.payload);
    yield put(deleteSucceeded(action.payload));
    yield put(showSuccess('menus.toast.deleted'));
  } catch (error) {
    yield put(deleteFailed(action.payload));
    yield put(showError(toApiError(error)));
  }
}

/** Reload the list and the administrator's own sidebar so the change is visible at once. */
function* afterChange(): SagaIterator {
  yield put(menusRequested());
  yield put(navigationRequested());
}

export function* menusSaga(): SagaIterator {
  yield takeLatest(menusRequested.type, loadMenus);
  yield takeLeading(saveRequested.type, handleSave);
  yield takeEvery(deleteRequested.type, handleDelete);
  yield takeEvery([saveSucceeded.type, deleteSucceeded.type], afterChange);
}
