/**
 * FEATURE REGISTRY — the one place where feature modules plug into the store.
 *
 * Adding a feature = create `src/features/<name>/` and register its reducer + saga here.
 * `npm run generate:feature -- <name>` does both automatically (keep the markers).
 */
import { authReducer } from './auth/auth.slice';
import { authSaga } from './auth/auth.saga';
import { filesReducer } from './files/files.slice';
import { filesSaga } from './files/files.saga';
import { menusReducer } from './menus/menus.slice';
import { menusSaga } from './menus/menus.saga';
import { navigationReducer } from './navigation/navigation.slice';
import { navigationSaga } from './navigation/navigation.saga';
import { rolesReducer } from './roles/roles.slice';
import { rolesSaga } from './roles/roles.saga';
import { toastReducer } from './toast/toast.slice';
import { usersReducer } from './users/users.slice';
import { usersSaga } from './users/users.saga';
import { ipWhitelistReducer } from './ipWhitelist/ipWhitelist.slice';
import { ipWhitelistSaga } from './ipWhitelist/ipWhitelist.saga';
import { auditLogsReducer } from './auditLogs/auditLogs.slice';
import { auditLogsSaga } from './auditLogs/auditLogs.saga';
import { analyticsReducer } from './analytics/analytics.slice';
import { analyticsSaga } from './analytics/analytics.saga';
import { securityAlertsReducer } from './securityAlerts/securityAlerts.slice';
import { securityAlertsSaga } from './securityAlerts/securityAlerts.saga';
import { serviceStatusReducer } from './serviceStatus/serviceStatus.slice';
import { serviceStatusSaga } from './serviceStatus/serviceStatus.saga';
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
