import { orderMenus } from './menu-order';
import type { Menu } from './menus.types';

const menu = (code: string, overrides: Partial<Menu> = {}): Menu => ({
  id: code,
  code,
  area: 'dashboard',
  parentId: null,
  labels: { id: code, en: code },
  path: `/${code}`,
  icon: null,
  sortOrder: 0,
  isActive: true,
  isSystem: false,
  visibleToAll: true,
  requiredPermission: null,
  roles: [],
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('orderMenus', () => {
  it('lists parents by sort order, each followed by its children', () => {
    const rows = orderMenus(
      [
        menu('users', { parentId: 'admin', sortOrder: 2 }),
        menu('admin', { sortOrder: 90, path: null }),
        menu('roles', { parentId: 'admin', sortOrder: 1 }),
        menu('dashboard', { sortOrder: 10 }),
        menu('home', { area: 'public' }),
      ],
      'dashboard',
    );

    expect(rows.map(({ menu: m, depth }) => `${depth}:${m.code}`)).toEqual([
      '0:dashboard',
      '0:admin',
      '1:roles',
      '1:users',
    ]);
  });
});
