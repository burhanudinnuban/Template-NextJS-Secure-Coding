import { type ApiSuccessBody, http, unwrap } from '@/lib/api';
import type { RoleSummary } from '../auth/auth.types';
import type { CreateRolePayload, PermissionGroup, Role, UpdateRolePayload } from './roles.types';

const rolePath = (id: string) => `/roles/${encodeURIComponent(id)}`;

export const rolesApi = {
  list: () => unwrap(http.get<ApiSuccessBody<Role[]>>('/roles')),

  /** id/code/name of every role (for menu visibility). */
  options: () => unwrap(http.get<ApiSuccessBody<RoleSummary[]>>('/roles/options')),

  /** Roles the current user may give to users (never more than they hold themselves). */
  assignable: () => unwrap(http.get<ApiSuccessBody<RoleSummary[]>>('/roles/assignable')),

  /** The permission catalog, grouped per module, labels in the UI language. */
  permissions: () => unwrap(http.get<ApiSuccessBody<PermissionGroup[]>>('/permissions')),

  create: (payload: CreateRolePayload) =>
    unwrap(http.post<ApiSuccessBody<Role>>('/roles', payload)),

  update: (id: string, payload: UpdateRolePayload) =>
    unwrap(http.patch<ApiSuccessBody<Role>>(rolePath(id), payload)),

  remove: async (id: string): Promise<void> => {
    await http.delete(rolePath(id));
  },
};
