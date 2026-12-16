import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError } from '@/lib/api';
import type {
  AuthStatus,
  ChangePasswordPayload,
  CurrentUser,
  ForgotPasswordPayload,
  LoginPayload,
  ResetPasswordPayload,
  SignOutReason,
  UpdateProfilePayload,
  UserSession,
} from './types';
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
  login: FormState;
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
}

const idleForm: FormState = { submitting: false, error: null };

export const initialAuthState: AuthState = {
  user: null,
  status: 'idle',
  signOutReason: null,
  login: idleForm,
  changePassword: idleForm,
  profile: { ...idleForm, switchLanguageTo: null },
  sessions: { items: [], loading: false, error: null, pendingIds: [] },
  forgotPassword: { ...idleForm, sent: false },
  resetPassword: { ...idleForm, done: false },
};

/**
 * Actions named "...Requested" are commands handled by `saga.ts`;
 * the others describe what happened (events) and only update the state.
 */
const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    // The credentials only travel in the action — they are not written to the state.
    loginRequested(state, _action: PayloadAction<LoginPayload>) {
      state.login = { submitting: true, error: null };
    },
    loginSucceeded(state, action: PayloadAction<CurrentUser>) {
      state.user = action.payload;
      state.status = 'authenticated';
      state.signOutReason = null;
      state.login = idleForm;
    },
    loginFailed(state, action: PayloadAction<ApiError>) {
      state.login = { submitting: false, error: action.payload };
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
  },
});

export const {
  loginRequested,
  loginSucceeded,
  loginFailed,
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

export const selectPermissions = (state: RootState) =>
  state.auth.user?.permissions ?? NO_PERMISSIONS;

/** Set for fast look-ups; recomputed only when the permission list changes. */
export const selectPermissionSet = createSelector(
  [selectPermissions],
  (permissions) => new Set(permissions),
);
