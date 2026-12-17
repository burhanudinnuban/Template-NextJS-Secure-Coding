/** Mirrors `RoleResponseDto` of the backend. */
export interface Role {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  /**
   * `superadmin`: always holds every permission (its permissions cannot be edited and MFA
   * cannot be switched off for it).
   */
  grantsAllPermissions: boolean;
  /** Members must use two-factor authentication (no permission until they enrol). */
  mfaRequired: boolean;
  permissions: string[];
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

/** Permissions of one module with translated labels (mirrors `PermissionGroupDto`). */
export interface PermissionGroup {
  group: string;
  label: string;
  permissions: {
    code: string;
    label: string;
    /** System configuration (roles, IP allow-list, integrations): never grantable to a role. */
    superadminOnly: boolean;
  }[];
}

export interface CreateRolePayload {
  code: string;
  name: string;
  description: string | null;
  permissions: string[];
  mfaRequired: boolean;
}

export type UpdateRolePayload = Partial<Omit<CreateRolePayload, 'code'>>;
