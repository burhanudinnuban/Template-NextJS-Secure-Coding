export type Role = 'admin' | 'user';

/** Mirrors `UserResponseDto` of the backend. */
export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  isActive: boolean;
  preferredLanguage: string;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface AuthSession {
  user: User;
  expiresIn: number;
}

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';

export type SignOutReason = 'logout' | 'session-expired' | 'password-changed';
