import { type ApiSuccessBody, http, unwrap } from '@/lib/api';
import { captchaHeaders } from '@/lib/captcha';
import type {
  AuthSession,
  ChangePasswordPayload,
  ConfirmMfaPayload,
  CurrentUser,
  ForgotPasswordPayload,
  LoginPayload,
  LoginResult,
  MfaCodePayload,
  MfaSetup,
  MfaStatus,
  ResetPasswordPayload,
  UpdateProfilePayload,
  UserSession,
} from './auth.types';

interface RecoveryCodesBody {
  recoveryCodes: string[];
}

/**
 * Auth endpoints. Tokens are set/cleared by the backend as HttpOnly cookies —
 * this code never reads or stores them.
 */
export const authApi = {
  /**
   * 200 -> signed in; 202 -> `{ mfaRequired: true }`, continue with `verifyMfaLogin`.
   * CAPTCHA-protected: call through `withCaptcha`.
   */
  login: (payload: LoginPayload, captcha: string | null) =>
    unwrap(http.post<ApiSuccessBody<LoginResult>>('/auth/login', payload, captchaHeaders(captcha))),

  /** Second sign-in step (the challenge cookie is sent by the browser). */
  verifyMfaLogin: (payload: MfaCodePayload) =>
    unwrap(http.post<ApiSuccessBody<AuthSession>>('/auth/login/mfa', payload)),

  mfaStatus: () => unwrap(http.get<ApiSuccessBody<MfaStatus>>('/auth/mfa')),

  mfaSetup: () => unwrap(http.post<ApiSuccessBody<MfaSetup>>('/auth/mfa/setup')),

  /** Returns the recovery codes (shown once). Every other session is signed out. */
  mfaEnable: async (payload: ConfirmMfaPayload): Promise<string[]> =>
    (await unwrap(http.post<ApiSuccessBody<RecoveryCodesBody>>('/auth/mfa/enable', payload)))
      .recoveryCodes,

  mfaDisable: async (payload: ConfirmMfaPayload): Promise<void> => {
    await http.post('/auth/mfa/disable', payload);
  },

  mfaRegenerateRecoveryCodes: async (payload: ConfirmMfaPayload): Promise<string[]> =>
    (
      await unwrap(
        http.post<ApiSuccessBody<RecoveryCodesBody>>('/auth/mfa/recovery-codes', payload),
      )
    ).recoveryCodes,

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

  /**
   * Always answers 202 — whether the address exists is never revealed.
   * CAPTCHA-protected: call through `withCaptcha`.
   */
  forgotPassword: async (payload: ForgotPasswordPayload, captcha: string | null): Promise<void> => {
    await http.post('/auth/forgot-password', payload, captchaHeaders(captcha));
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<void> => {
    await http.post('/auth/reset-password', payload);
  },
};
