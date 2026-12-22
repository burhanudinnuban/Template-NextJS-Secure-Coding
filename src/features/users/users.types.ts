import type { RoleSummary, User } from '../auth/auth.types';

export type { RoleSummary, User };

export interface UsersQuery {
  page: number;
  limit: number;
  search: string;
  /** Only users holding this role ('' = all). */
  roleId: string;
}

export interface CreateUserPayload {
  email: string;
  fullName: string;
  password: string;
  /** Omitted = the default role (`user`). */
  roleIds?: string[];
}

export interface UpdateUserPayload {
  fullName?: string;
  roleIds?: string[];
  isActive?: boolean;
}
