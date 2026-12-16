/** Mirrors `RoleResponseDto` of the backend. */
export interface Role {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  /** `admin`: always holds every permission (its permissions cannot be edited). */
  grantsAllPermissions: boolean;
  permissions: string[];
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

/** Permissions of one module with translated labels (mirrors `PermissionGroupDto`). */
export interface PermissionGroup {
  group: string;
  label: string;
  permissions: { code: string; label: string }[];
}

export interface CreateRolePayload {
  code: string;
  name: string;
  description: string | null;
  permissions: string[];
}

export type UpdateRolePayload = Partial<Omit<CreateRolePayload, 'code'>>;
