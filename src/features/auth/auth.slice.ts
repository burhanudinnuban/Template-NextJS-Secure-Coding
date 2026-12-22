import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError } from '@/lib/api';
import type {
  AuthStatus,
  ChangePasswordPayload,
  ConfirmMfaPayload,
  CurrentUser,
  ForgotPasswordPayload,
  LoginPayload,
  MfaCodePayload,
  MfaSetup,
  MfaStatus,
  ResetPasswordPayload,
  SignOutReason,
  UpdateProfilePayload,
  UserSession,
} from './auth.types';
import type { RootState } from '@/store';

interface FormState {
  submitting: boolean;
  error: ApiError | null;
}

export interface AuthState {
  /** Profile + permissions of the signed-in user. Tokens are NEVER stored here (HttpOnly cookies). */
  user: CurrentUser | null;
  status: AuthStatus;
  signOutReason: SignOutReason | null;
  /** `mfaPending`: the password was accepted, the second factor is asked for. */
  login: FormState & { mfaPending: boolean };
  changePassword: FormState;
  /** `switchLanguageTo`: the user just chose another preferred language -> switch the UI once. */
  profile: FormState & { switchLanguageTo: string | null };
  sessions: {
    items: UserSession[];
    loading: boolean;
    error: ApiError | null;
    pendingIds: string[];
  };
  forgotPassword: FormState & { sent: boolean };
  resetPassword: FormState & { done: boolean };
  /** Two-factor authentication of the signed-in user (profile page). */
  mfa: FormState & {
    status: MfaStatus | null;
    loading: boolean;
    /** Pending enrolment (QR code). Cleared when the setup ends or the card is left. */
    setup: MfaSetup | null;
    /** Shown ONCE after enabling / regenerating, cleared when dismissed. */
    recoveryCodes: string[] | null;
  };
}

const idleForm: FormState = { submitting: false, error: null };
const idleLogin = { ...idleForm, mfaPending: false };
const idleMfa: AuthState['mfa'] = {
  ...idleForm,
  status: null,
  loading: false,
  setup: null,
  recoveryCodes: null,
};

/** The challenge is gone (expired, too many wrong codes, locked): start over with the password. */
const CHALLENGE_ENDING_ERRORS = new Set(['AUTH_MFA_CHALLENGE_EXPIRED', 'AUTH_ACCOUNT_LOCKED']);

export const initialAuthState: AuthState = {
  user: null,
  status: 'idle',
  signOutReason: null,
  login: idleLogin,
  changePassword: idleForm,
  profile: { ...idleForm, switchLanguageTo: null },
  sessions: { items: [], loading: false, error: null, pendingIds: [] },
  forgotPassword: { ...idleForm, sent: false },
  resetPassword: { ...idleForm, done: false },
  mfa: idleMfa,
};

/**
 * Actions named "...Requested" are commands handled by `auth.saga.ts`;
 * the others describe what happened (events) and only update the state.
 */
const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    // The credentials only travel in the action — they are not written to the state.
    loginRequested(state, _action: PayloadAction<LoginPayload>) {
      state.login = { submitting: true, error: null, mfaPending: false };
    },
    loginSucceeded(state, action: PayloadAction<CurrentUser>) {
      state.user = action.payload;
      state.status = 'authenticated';
      state.signOutReason = null;
      state.login = idleLogin;
    },
    loginFailed(state, action: PayloadAction<ApiError>) {
      state.login = { submitting: false, error: action.payload, mfaPending: false };
    },
    loginMfaRequired(state) {
      state.login = { submitting: false, error: null, mfaPending: true };
    },
    mfaLoginRequested(state, _action: PayloadAction<MfaCodePayload>) {
      state.login = { submitting: true, error: null, mfaPending: true };
    },
    mfaLoginFailed(state, action: PayloadAction<ApiError>) {
      state.login = {
        submitting: false,
        error: action.payload,
        mfaPending: !CHALLENGE_ENDING_ERRORS.has(action.payload.code),
      };
    },
    mfaLoginCancelled(state) {
      state.login = idleLogin;
    },

    currentUserRequested(state) {
      state.status = 'loading';
    },
    /** Reloads profile + permissions in the background (after roles changed), no spinner. */
    currentUserRefreshRequested() {},
    currentUserLoaded(state, action: PayloadAction<CurrentUser>) {
      state.user = action.payload;
      state.status = 'authenticated';
    },
    currentUserFailed(state) {
      state.user = null;
      state.status = 'unauthenticated';
    },

    logoutRequested() {},
    logoutAllRequested() {},
    signedOut(_state, action: PayloadAction<SignOutReason>) {
      return { ...initialAuthState, status: 'unauthenticated', signOutReason: action.payload };
    },

    passwordChangeRequested(state, _action: PayloadAction<ChangePasswordPayload>) {
      state.changePassword = { submitting: true, error: null };
    },
    passwordChangeFailed(state, action: PayloadAction<ApiError>) {
      state.changePassword = { submitting: false, error: action.payload };
    },

    profileUpdateRequested(state, _action: PayloadAction<UpdateProfilePayload>) {
      state.profile = { submitting: true, error: null, switchLanguageTo: null };
    },
    profileUpdated(state, action: PayloadAction<CurrentUser>) {
      const previousLanguage = state.user?.preferredLanguage;
      state.user = action.payload;
      state.profile = {
        submitting: false,
        error: null,
        switchLanguageTo:
          action.payload.preferredLanguage !== previousLanguage
            ? action.payload.preferredLanguage
            : null,
      };
    },
    profileUpdateFailed(state, action: PayloadAction<ApiError>) {
      state.profile = {
        submitting: false,
        error: action.payload,
        switchLanguageTo: null,
      };
    },
    profileLanguageApplied(state) {
      state.profile.switchLanguageTo = null;
    },

    sessionsRequested(state) {
      state.sessions.loading = true;
      state.sessions.error = null;
    },
    sessionsLoaded(state, action: PayloadAction<UserSession[]>) {
      state.sessions.items = action.payload;
      state.sessions.loading = false;
    },
    sessionsFailed(state, action: PayloadAction<ApiError>) {
      state.sessions.loading = false;
      state.sessions.error = action.payload;
    },
    sessionRevokeRequested(state, action: PayloadAction<string>) {
      state.sessions.pendingIds.push(action.payload);
    },
    sessionRevoked(state, action: PayloadAction<string>) {
      state.sessions.items = state.sessions.items.filter(
        (session) => session.id !== action.payload,
      );
      state.sessions.pendingIds = state.sessions.pendingIds.filter((id) => id !== action.payload);
    },
    /** The error itself is shown as a toast by the saga. */
    sessionRevokeFailed(state, action: PayloadAction<string>) {
      state.sessions.pendingIds = state.sessions.pendingIds.filter((id) => id !== action.payload);
    },

    /** Clears the forgot/reset password forms when their page is opened. */
    passwordRecoveryReset(state) {
      state.forgotPassword = initialAuthState.forgotPassword;
      state.resetPassword = initialAuthState.resetPassword;
    },
    forgotPasswordRequested(state, _action: PayloadAction<ForgotPasswordPayload>) {
      state.forgotPassword = { submitting: true, error: null, sent: false };
    },
    forgotPasswordSent(state) {
      state.forgotPassword = { submitting: false, error: null, sent: true };
    },
    forgotPasswordFailed(state, action: PayloadAction<ApiError>) {
      state.forgotPassword = { submitting: false, error: action.payload, sent: false };
    },
    // The reset token only travels in the action — it is never written to the state.
    resetPasswordRequested(state, _action: PayloadAction<ResetPasswordPayload>) {
      state.resetPassword = { submitting: true, error: null, done: false };
    },
    resetPasswordSucceeded(state) {
      state.resetPassword = { submitting: false, error: null, done: true };
    },
    resetPasswordFailed(state, action: PayloadAction<ApiError>) {
      state.resetPassword = { submitting: false, error: action.payload, done: false };
    },

    // ----- Two-factor authentication (profile) -----
    mfaStatusRequested(state) {
      state.mfa.loading = true;
    },
    mfaStatusLoaded(state, action: PayloadAction<MfaStatus>) {
      state.mfa.status = action.payload;
      state.mfa.loading = false;
    },
    mfaStatusFailed(state, action: PayloadAction<ApiError>) {
      state.mfa.loading = false;
      state.mfa.error = action.payload;
    },
    mfaSetupRequested(state) {
      state.mfa = { ...state.mfa, submitting: true, error: null, recoveryCodes: null };
    },
    mfaSetupStarted(state, action: PayloadAction<MfaSetup>) {
      state.mfa = { ...state.mfa, submitting: false, setup: action.payload };
    },
    // The password and the code only travel in the action — they are not written to the state.
    mfaEnableRequested(state, _action: PayloadAction<ConfirmMfaPayload>) {
      state.mfa = { ...state.mfa, submitting: true, error: null };
    },
    mfaEnabled(state, action: PayloadAction<string[]>) {
      state.mfa = { ...state.mfa, submitting: false, setup: null, recoveryCodes: action.payload };
    },
    mfaDisableRequested(state, _action: PayloadAction<ConfirmMfaPayload>) {
      state.mfa = { ...state.mfa, submitting: true, error: null };
    },
    mfaDisabled(state) {
      state.mfa = { ...state.mfa, submitting: false, recoveryCodes: null };
    },
    mfaRecoveryCodesRequested(state, _action: PayloadAction<ConfirmMfaPayload>) {
      state.mfa = { ...state.mfa, submitting: true, error: null };
    },
    mfaRecoveryCodesIssued(state, action: PayloadAction<string[]>) {
      state.mfa = { ...state.mfa, submitting: false, recoveryCodes: action.payload };
    },
    mfaActionFailed(state, action: PayloadAction<ApiError>) {
      state.mfa = { ...state.mfa, submitting: false, error: action.payload };
    },
    /** Setup cancelled, recovery codes saved, or the profile page left: forget the secrets. */
    mfaFlowReset(state) {
      state.mfa = {
        ...state.mfa,
        submitting: false,
        error: null,
        setup: null,
        recoveryCodes: null,
      };
    },
  },
});

export const {
  loginRequested,
  loginSucceeded,
  loginFailed,
  loginMfaRequired,
  mfaLoginRequested,
  mfaLoginFailed,
  mfaLoginCancelled,
  currentUserRequested,
  currentUserRefreshRequested,
  currentUserLoaded,
  currentUserFailed,
  logoutRequested,
  logoutAllRequested,
  signedOut,
  passwordChangeRequested,
  passwordChangeFailed,
  profileUpdateRequested,
  profileUpdated,
  profileUpdateFailed,
  profileLanguageApplied,
  sessionsRequested,
  sessionsLoaded,
  sessionsFailed,
  sessionRevokeRequested,
  sessionRevoked,
  sessionRevokeFailed,
  passwordRecoveryReset,
  forgotPasswordRequested,
  forgotPasswordSent,
  forgotPasswordFailed,
  resetPasswordRequested,
  resetPasswordSucceeded,
  resetPasswordFailed,
  mfaStatusRequested,
  mfaStatusLoaded,
  mfaStatusFailed,
  mfaSetupRequested,
  mfaSetupStarted,
  mfaEnableRequested,
  mfaEnabled,
  mfaDisableRequested,
  mfaDisabled,
  mfaRecoveryCodesRequested,
  mfaRecoveryCodesIssued,
  mfaActionFailed,
  mfaFlowReset,
} = authSlice.actions;

export const authReducer = authSlice.reducer;

// ---------- Selectors ----------

const NO_PERMISSIONS: readonly string[] = [];

export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectSignOutReason = (state: RootState) => state.auth.signOutReason;
export const selectLoginState = (state: RootState) => state.auth.login;
export const selectChangePasswordState = (state: RootState) => state.auth.changePassword;
export const selectProfileState = (state: RootState) => state.auth.profile;
export const selectSessionsState = (state: RootState) => state.auth.sessions;
export const selectForgotPasswordState = (state: RootState) => state.auth.forgotPassword;
export const selectResetPasswordState = (state: RootState) => state.auth.resetPassword;
export const selectMfaState = (state: RootState) => state.auth.mfa;

export const selectPermissions = (state: RootState) =>
  state.auth.user?.permissions ?? NO_PERMISSIONS;

/** Set for fast look-ups; recomputed only when the permission list changes. */
export const selectPermissionSet = createSelector(
  [selectPermissions],
  (permissions) => new Set(permissions),
);
