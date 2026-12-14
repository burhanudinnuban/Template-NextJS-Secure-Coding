import type { Role, User } from '../auth/types';

export type { Role, User };

export interface UsersQuery {
  page: number;
  limit: number;
  search: string;
}

export interface CreateUserPayload {
  email: string;
  fullName: string;
  password: string;
  role: Role;
}

export interface UpdateUserPayload {
  fullName?: string;
  role?: Role;
  isActive?: boolean;
}
