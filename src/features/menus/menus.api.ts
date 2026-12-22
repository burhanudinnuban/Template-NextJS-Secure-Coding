import { type ApiSuccessBody, http, unwrap } from '@/lib/api';
import type { CreateMenuPayload, Menu, UpdateMenuPayload } from './menus.types';

const menuPath = (id: string) => `/menus/${encodeURIComponent(id)}`;

export const menusApi = {
  list: () => unwrap(http.get<ApiSuccessBody<Menu[]>>('/menus')),

  create: (payload: CreateMenuPayload) =>
    unwrap(http.post<ApiSuccessBody<Menu>>('/menus', payload)),

  update: (id: string, payload: UpdateMenuPayload) =>
    unwrap(http.patch<ApiSuccessBody<Menu>>(menuPath(id), payload)),

  remove: async (id: string): Promise<void> => {
    await http.delete(menuPath(id));
  },
};
