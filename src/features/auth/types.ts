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
  /** Two-factor authentication (authenticator app) is turned on. */
  mfaEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * The signed-in user (mirrors `CurrentUserDto`): the profile plus the effective permissions
 * of all their roles. The UI uses `permissions` only to hide what the backend would refuse.
 */
export interface CurrentUser extends User {
  permissions: string[];
  /** One of the user's roles requires two-factor authentication. */
  mfaRequired: boolean;
  /** Required but not set up yet: NO permission until the user enrols (profile page). */
  mfaEnrollmentRequired: boolean;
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

/**
 * Login answered with 202: the password was right, now the second factor is needed. The
 * challenge itself travels in an HttpOnly cookie (never visible to JavaScript).
 */
export interface MfaChallenge {
  mfaRequired: true;
  expiresIn: number;
}

export type LoginResult = AuthSession | MfaChallenge;

/** A code from the authenticator app, or a recovery code. */
export interface MfaCodePayload {
  code: string;
}

/** Changes to two-factor authentication need the password AND a code. */
export interface ConfirmMfaPayload extends MfaCodePayload {
  currentPassword: string;
}

/** Mirrors `MfaStatusDto`. */
export interface MfaStatus {
  enabled: boolean;
  required: boolean;
  recoveryCodesRemaining: number;
}

/** Mirrors `MfaSetupDto`: shown as a QR code, kept only until the setup ends. */
export interface MfaSetup {
  secret: string;
  otpauthUri: string;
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
