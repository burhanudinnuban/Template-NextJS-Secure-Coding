import type { RootState } from '@/store';

export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectSignOutReason = (state: RootState) => state.auth.signOutReason;
export const selectLoginState = (state: RootState) => state.auth.login;
export const selectChangePasswordState = (state: RootState) => state.auth.changePassword;
export const selectIsAdmin = (state: RootState) => state.auth.user?.role === 'admin';
