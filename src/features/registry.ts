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
import { auditLogsReducer } from './auditLogs/slice';
import { auditLogsSaga } from './auditLogs/saga';
import { analyticsReducer } from './analytics/slice';
import { analyticsSaga } from './analytics/saga';
import { securityAlertsReducer } from './securityAlerts/slice';
import { securityAlertsSaga } from './securityAlerts/saga';
import { serviceStatusReducer } from './serviceStatus/slice';
import { serviceStatusSaga } from './serviceStatus/saga';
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
  auditLogs: auditLogsReducer,
  analytics: analyticsReducer,
  securityAlerts: securityAlertsReducer,
  serviceStatus: serviceStatusReducer,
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
  auditLogsSaga,
  analyticsSaga,
  securityAlertsSaga,
  serviceStatusSaga,
  // <generator:sagas>
];
