import { type ApiSuccessBody, http, unwrap, unwrapPaginated } from '@/lib/api';
import type { CreateUserPayload, UpdateUserPayload, User, UsersQuery } from './users.types';

/** Path parameters are always encoded (no path injection via ids). */
const userPath = (id: string) => `/users/${encodeURIComponent(id)}`;

export const usersApi = {
  list: ({ page, limit, search, roleId }: UsersQuery) =>
    unwrapPaginated(
      http.get<ApiSuccessBody<User[]>>('/users', {
        params: { page, limit, search: search.trim() || undefined, roleId: roleId || undefined },
      }),
    ),

  create: (payload: CreateUserPayload) =>
    unwrap(http.post<ApiSuccessBody<User>>('/users', payload)),

  update: (id: string, payload: UpdateUserPayload) =>
    unwrap(http.patch<ApiSuccessBody<User>>(userPath(id), payload)),

  remove: async (id: string): Promise<void> => {
    await http.delete(userPath(id));
  },

  /** Turns off the user's two-factor authentication (lost phone); signs them out everywhere. */
  resetMfa: async (id: string): Promise<void> => {
    await http.post(`${userPath(id)}/mfa/reset`);
  },
};
