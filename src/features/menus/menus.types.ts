import type { RoleSummary } from '../auth/auth.types';

export type MenuArea = 'public' | 'dashboard';
export const MENU_AREAS: readonly MenuArea[] = ['public', 'dashboard'];

/** Mirrors `MenuResponseDto` of the backend. */
export interface Menu {
  id: string;
  code: string;
  area: MenuArea;
  parentId: string | null;
  labels: { id: string; en: string };
  path: string | null;
  icon: string | null;
  sortOrder: number;
  isActive: boolean;
  /** Built-in menu: its link, permission and position cannot be changed, it cannot be deleted. */
  isSystem: boolean;
  visibleToAll: boolean;
  requiredPermission: string | null;
  roles: RoleSummary[];
  updatedAt: string;
}

export interface CreateMenuPayload {
  code: string;
  area: MenuArea;
  parentId: string | null;
  labels: { id: string; en: string };
  path: string | null;
  icon: string | null;
  sortOrder: number;
  isActive: boolean;
  /** Dashboard menus only — public menus are always visible to everyone. */
  visibleToAll?: boolean;
  requiredPermission?: string | null;
  roleIds?: string[];
}

export type UpdateMenuPayload = Partial<Omit<CreateMenuPayload, 'code' | 'area'>>;
