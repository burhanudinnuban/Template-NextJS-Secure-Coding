import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError } from '@/lib/http/types';
import type { AuthStatus, ChangePasswordPayload, LoginPayload, SignOutReason, User } from './types';

export interface AuthState {
  /** Profile of the signed-in user. Tokens are NEVER stored here (HttpOnly cookies). */
  user: User | null;
  status: AuthStatus;
  signOutReason: SignOutReason | null;
  login: { submitting: boolean; error: ApiError | null };
  changePassword: { submitting: boolean; error: ApiError | null };
}

export const initialAuthState: AuthState = {
  user: null,
  status: 'idle',
  signOutReason: null,
  login: { submitting: false, error: null },
  changePassword: { submitting: false, error: null },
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
    loginSucceeded(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.status = 'authenticated';
      state.signOutReason = null;
      state.login = { submitting: false, error: null };
    },
    loginFailed(state, action: PayloadAction<ApiError>) {
      state.login = { submitting: false, error: action.payload };
    },

    currentUserRequested(state) {
      state.status = 'loading';
    },
    currentUserLoaded(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.status = 'authenticated';
    },
    currentUserFailed(state) {
      state.user = null;
      state.status = 'unauthenticated';
    },

    logoutRequested() {},
    signedOut(state, action: PayloadAction<SignOutReason>) {
      return { ...initialAuthState, status: 'unauthenticated', signOutReason: action.payload };
    },

    passwordChangeRequested(state, _action: PayloadAction<ChangePasswordPayload>) {
      state.changePassword = { submitting: true, error: null };
    },
    passwordChangeFailed(state, action: PayloadAction<ApiError>) {
      state.changePassword = { submitting: false, error: action.payload };
    },
  },
});

export const {
  loginRequested,
  loginSucceeded,
  loginFailed,
  currentUserRequested,
  currentUserLoaded,
  currentUserFailed,
  logoutRequested,
  signedOut,
  passwordChangeRequested,
  passwordChangeFailed,
} = authSlice.actions;

export const authReducer = authSlice.reducer;
