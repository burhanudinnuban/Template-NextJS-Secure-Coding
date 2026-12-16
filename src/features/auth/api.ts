import { type ApiSuccessBody, http, unwrap } from '@/lib/api';
import type {
  AuthSession,
  ChangePasswordPayload,
  CurrentUser,
  ForgotPasswordPayload,
  LoginPayload,
  ResetPasswordPayload,
  UpdateProfilePayload,
  UserSession,
} from './types';

/**
 * Auth endpoints. Tokens are set/cleared by the backend as HttpOnly cookies —
 * this code never reads or stores them.
 */
export const authApi = {
  login: (payload: LoginPayload) =>
    unwrap(http.post<ApiSuccessBody<AuthSession>>('/auth/login', payload)),

  me: () => unwrap(http.get<ApiSuccessBody<CurrentUser>>('/auth/me')),

  updateProfile: (payload: UpdateProfilePayload) =>
    unwrap(http.patch<ApiSuccessBody<CurrentUser>>('/auth/me', payload)),

  logout: async (): Promise<void> => {
    await http.post('/auth/logout');
  },

  logoutAll: async (): Promise<void> => {
    await http.post('/auth/logout-all');
  },

  sessions: () => unwrap(http.get<ApiSuccessBody<UserSession[]>>('/auth/sessions')),

  revokeSession: async (id: string): Promise<void> => {
    await http.delete(`/auth/sessions/${encodeURIComponent(id)}`);
  },

  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    await http.post('/auth/change-password', payload);
  },

  /** Always answers 202 — whether the address exists is never revealed. */
  forgotPassword: async (payload: ForgotPasswordPayload): Promise<void> => {
    await http.post('/auth/forgot-password', payload);
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<void> => {
    await http.post('/auth/reset-password', payload);
  },
};
