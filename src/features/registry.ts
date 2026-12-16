/**
 * FEATURE REGISTRY — the one place where feature modules plug into the store.
 *
 * Adding a feature = create `src/features/<name>/` and register its reducer + saga here.
 * `npm run generate:feature -- <name>` does both automatically (keep the markers).
 */
import { authReducer } from './auth/slice';
import { authSaga } from './auth/saga';
import { filesReducer } from './files/slice';
import { filesSaga } from './files/saga';
import { menusReducer } from './menus/slice';
import { menusSaga } from './menus/saga';
import { navigationReducer } from './navigation/slice';
import { navigationSaga } from './navigation/saga';
import { rolesReducer } from './roles/slice';
import { rolesSaga } from './roles/saga';
import { toastReducer } from './toast/slice';
import { usersReducer } from './users/slice';
import { usersSaga } from './users/saga';
import { ipWhitelistReducer } from './ipWhitelist/slice';
import { ipWhitelistSaga } from './ipWhitelist/saga';
// <generator:imports>

export const featureReducers = {
  auth: authReducer,
  navigation: navigationReducer,
  users: usersReducer,
  roles: rolesReducer,
  menus: menusReducer,
  files: filesReducer,
  toast: toastReducer,
  ipWhitelist: ipWhitelistReducer,
  // <generator:reducers>
};

export const featureSagas = [
  authSaga,
  navigationSaga,
  usersSaga,
  rolesSaga,
  menusSaga,
  filesSaga,
  ipWhitelistSaga,
  // <generator:sagas>
];
