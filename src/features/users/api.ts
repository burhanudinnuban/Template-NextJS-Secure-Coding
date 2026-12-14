import { http, unwrap, unwrapPaginated } from '@/lib/http/client';
import type { ApiSuccessBody } from '@/lib/http/types';
import type { CreateUserPayload, UpdateUserPayload, User, UsersQuery } from './types';

/** Path parameters are always encoded (no path injection via ids). */
const userPath = (id: string) => `/users/${encodeURIComponent(id)}`;

export const usersApi = {
  list: ({ page, limit, search }: UsersQuery) =>
    unwrapPaginated(
      http.get<ApiSuccessBody<User[]>>('/users', {
        params: { page, limit, search: search.trim() || undefined },
      }),
    ),

  create: (payload: CreateUserPayload) =>
    unwrap(http.post<ApiSuccessBody<User>>('/users', payload)),

  update: (id: string, payload: UpdateUserPayload) =>
    unwrap(http.patch<ApiSuccessBody<User>>(userPath(id), payload)),

  remove: async (id: string): Promise<void> => {
    await http.delete(userPath(id));
  },
};
