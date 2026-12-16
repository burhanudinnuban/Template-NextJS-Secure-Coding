/** Short role description used wherever roles are listed (mirrors `RoleSummaryDto`). */
export interface RoleSummary {
  id: string;
  code: string;
  name: string;
}

/** Mirrors `UserResponseDto` of the backend. */
export interface User {
  id: string;
  email: string;
  fullName: string;
  roles: RoleSummary[];
  isActive: boolean;
  preferredLanguage: string;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * The signed-in user (mirrors `CurrentUserDto`): the profile plus the effective permissions
 * of all their roles. The UI uses `permissions` only to hide what the backend would refuse.
 */
export interface CurrentUser extends User {
  permissions: string[];
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  preferredLanguage?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

export interface AuthSession {
  user: CurrentUser;
  expiresIn: number;
}

/** An active sign-in of the current user (mirrors `SessionResponseDto`). */
export interface UserSession {
  id: string;
  createdAt: string;
  ip: string | null;
  userAgent: string | null;
  current: boolean;
}

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

export type SignOutReason = 'logout' | 'session-expired' | 'password-changed';
