import { http, unwrap } from '@/lib/http/client';
import type { ApiSuccessBody } from '@/lib/http/types';
import type { AuthSession, ChangePasswordPayload, LoginPayload, User } from './types';

/**
 * Auth endpoints. Tokens are set/cleared by the backend as HttpOnly cookies —
 * this code never reads or stores them.
 */
export const authApi = {
  login: (payload: LoginPayload) =>
    unwrap(http.post<ApiSuccessBody<AuthSession>>('/auth/login', payload)),

  me: () => unwrap(http.get<ApiSuccessBody<User>>('/auth/me')),

  logout: async (): Promise<void> => {
    await http.post('/auth/logout');
  },

  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    await http.post('/auth/change-password', payload);
  },
};
