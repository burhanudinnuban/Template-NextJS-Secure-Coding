import type { SagaIterator } from 'redux-saga';
import { call, put, takeEvery, takeLatest, takeLeading } from 'redux-saga/effects';
import { isServiceUnavailable, toApiError } from '@/lib/api';
import { withCaptcha } from '@/lib/captcha';
import { showError, showSuccess } from '../toast/toast.slice';
import { authApi } from './auth.api';
import {
  currentUserFailed,
  currentUserLoaded,
  currentUserRefreshRequested,
  currentUserRequested,
  forgotPasswordFailed,
  forgotPasswordRequested,
  forgotPasswordSent,
  loginFailed,
  loginMfaRequired,
  loginRequested,
  loginSucceeded,
  mfaActionFailed,
  mfaDisabled,
  mfaDisableRequested,
  mfaEnabled,
  mfaEnableRequested,
  mfaLoginFailed,
  mfaLoginRequested,
  mfaRecoveryCodesIssued,
  mfaRecoveryCodesRequested,
  mfaSetupRequested,
  mfaSetupStarted,
  mfaStatusFailed,
  mfaStatusLoaded,
  mfaStatusRequested,
  logoutAllRequested,
  logoutRequested,
  passwordChangeFailed,
  passwordChangeRequested,
  profileUpdated,
  profileUpdateFailed,
  profileUpdateRequested,
  resetPasswordFailed,
  resetPasswordRequested,
  resetPasswordSucceeded,
  sessionRevoked,
  sessionRevokeFailed,
  sessionRevokeRequested,
  sessionsFailed,
  sessionsLoaded,
  sessionsRequested,
  signedOut,
} from './auth.slice';
import type {
  AuthSession,
  CurrentUser,
  ForgotPasswordPayload,
  LoginPayload,
  LoginResult,
  MfaSetup,
  MfaStatus,
  UserSession,
} from './auth.types';

export function* handleLogin(action: ReturnType<typeof loginRequested>): SagaIterator {
  try {
    const result: LoginResult = yield call(
      withCaptcha<LoginPayload, LoginResult>,
      authApi.login,
      action.payload,
    );
    if ('mfaRequired' in result) {
      yield put(loginMfaRequired());
      return;
    }
    yield put(loginSucceeded(result.user));
  } catch (error) {
    yield put(loginFailed(toApiError(error)));
  }
}

export function* handleMfaLogin(action: ReturnType<typeof mfaLoginRequested>): SagaIterator {
  try {
    const session: AuthSession = yield call(authApi.verifyMfaLogin, action.payload);
    yield put(loginSucceeded(session.user));
  } catch (error) {
    yield put(mfaLoginFailed(toApiError(error)));
  }
}

export function* handleLoadCurrentUser(): SagaIterator {
  try {
    const user: CurrentUser = yield call(authApi.me);
    yield put(currentUserLoaded(user));
  } catch (error) {
    // The API is unreachable: that says nothing about the session. Stay "loading" instead of
    // sending the user to the login page; features/serviceStatus asks again once it is back.
    if (isServiceUnavailable(toApiError(error))) {
      return;
    }
    yield put(currentUserFailed());
  }
}

/** Background refresh: failures are ignored (an expired session is handled by the HTTP client). */
export function* handleRefreshCurrentUser(): SagaIterator {
  try {
    const user: CurrentUser = yield call(authApi.me);
    yield put(currentUserLoaded(user));
  } catch {
    // keep the current state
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

export function* handleLogoutAll(): SagaIterator {
  try {
    yield call(authApi.logoutAll);
  } catch {
    // Same as logout: never leave the UI signed in.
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

export function* handleUpdateProfile(
  action: ReturnType<typeof profileUpdateRequested>,
): SagaIterator {
  try {
    const user: CurrentUser = yield call(authApi.updateProfile, action.payload);
    yield put(profileUpdated(user));
    yield put(showSuccess('profile.toast.saved'));
  } catch (error) {
    yield put(profileUpdateFailed(toApiError(error)));
  }
}

export function* handleLoadSessions(): SagaIterator {
  try {
    const sessions: UserSession[] = yield call(authApi.sessions);
    yield put(sessionsLoaded(sessions));
  } catch (error) {
    yield put(sessionsFailed(toApiError(error)));
  }
}

export function* handleRevokeSession(
  action: ReturnType<typeof sessionRevokeRequested>,
): SagaIterator {
  try {
    yield call(authApi.revokeSession, action.payload);
    yield put(sessionRevoked(action.payload));
    yield put(showSuccess('profile.toast.sessionRevoked'));
  } catch (error) {
    yield put(sessionRevokeFailed(action.payload));
    yield put(showError(toApiError(error)));
  }
}

export function* handleForgotPassword(
  action: ReturnType<typeof forgotPasswordRequested>,
): SagaIterator {
  try {
    yield call(withCaptcha<ForgotPasswordPayload, void>, authApi.forgotPassword, action.payload);
    yield put(forgotPasswordSent());
  } catch (error) {
    yield put(forgotPasswordFailed(toApiError(error)));
  }
}

export function* handleResetPassword(
  action: ReturnType<typeof resetPasswordRequested>,
): SagaIterator {
  try {
    yield call(authApi.resetPassword, action.payload);
    yield put(resetPasswordSucceeded());
  } catch (error) {
    yield put(resetPasswordFailed(toApiError(error)));
  }
}

// ---------- Two-factor authentication (profile) ----------

export function* handleLoadMfaStatus(): SagaIterator {
  try {
    const status: MfaStatus = yield call(authApi.mfaStatus);
    yield put(mfaStatusLoaded(status));
  } catch (error) {
    yield put(mfaStatusFailed(toApiError(error)));
  }
}

export function* handleMfaSetup(): SagaIterator {
  try {
    const setup: MfaSetup = yield call(authApi.mfaSetup);
    yield put(mfaSetupStarted(setup));
  } catch (error) {
    yield put(mfaActionFailed(toApiError(error)));
  }
}

/** Permissions may change with the MFA state (a role can require it): reload them. */
function* afterMfaChange(): SagaIterator {
  yield put(currentUserRefreshRequested());
  yield put(mfaStatusRequested());
}

export function* handleMfaEnable(action: ReturnType<typeof mfaEnableRequested>): SagaIterator {
  try {
    const recoveryCodes: string[] = yield call(authApi.mfaEnable, action.payload);
    yield put(mfaEnabled(recoveryCodes));
    yield* afterMfaChange();
    // The backend signed out every other session.
    yield put(sessionsRequested());
    yield put(showSuccess('profile.mfa.toast.enabled'));
  } catch (error) {
    yield put(mfaActionFailed(toApiError(error)));
  }
}

export function* handleMfaDisable(action: ReturnType<typeof mfaDisableRequested>): SagaIterator {
  try {
    yield call(authApi.mfaDisable, action.payload);
    yield put(mfaDisabled());
    yield* afterMfaChange();
    yield put(showSuccess('profile.mfa.toast.disabled'));
  } catch (error) {
    yield put(mfaActionFailed(toApiError(error)));
  }
}

export function* handleMfaRecoveryCodes(
  action: ReturnType<typeof mfaRecoveryCodesRequested>,
): SagaIterator {
  try {
    const recoveryCodes: string[] = yield call(authApi.mfaRegenerateRecoveryCodes, action.payload);
    yield put(mfaRecoveryCodesIssued(recoveryCodes));
    yield put(mfaStatusRequested());
  } catch (error) {
    yield put(mfaActionFailed(toApiError(error)));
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
  yield takeLeading(mfaLoginRequested.type, handleMfaLogin);
  yield takeLatest(mfaStatusRequested.type, handleLoadMfaStatus);
  yield takeLeading(mfaSetupRequested.type, handleMfaSetup);
  yield takeLeading(mfaEnableRequested.type, handleMfaEnable);
  yield takeLeading(mfaDisableRequested.type, handleMfaDisable);
  yield takeLeading(mfaRecoveryCodesRequested.type, handleMfaRecoveryCodes);
  yield takeLatest(currentUserRequested.type, handleLoadCurrentUser);
  yield takeLatest(currentUserRefreshRequested.type, handleRefreshCurrentUser);
  yield takeLeading(logoutRequested.type, handleLogout);
  yield takeLeading(logoutAllRequested.type, handleLogoutAll);
  yield takeLeading(passwordChangeRequested.type, handleChangePassword);
  yield takeLeading(profileUpdateRequested.type, handleUpdateProfile);
  yield takeLatest(sessionsRequested.type, handleLoadSessions);
  yield takeEvery(sessionRevokeRequested.type, handleRevokeSession);
  yield takeLeading(forgotPasswordRequested.type, handleForgotPassword);
  yield takeLeading(resetPasswordRequested.type, handleResetPassword);
}
