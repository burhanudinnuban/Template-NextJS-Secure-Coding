import { type ApiSuccessBody, http, unwrap } from '@/lib/api';
import type { MenuNode } from './navigation.types';

export const navigationApi = {
  /** Dashboard menu, already filtered by the backend for the signed-in user. */
  dashboard: () => unwrap(http.get<ApiSuccessBody<MenuNode[]>>('/menus/navigation')),
};
