import type { Menu, MenuArea } from './menus.types';

const bySortOrder = (a: Menu, b: Menu) => a.sortOrder - b.sortOrder || a.code.localeCompare(b.code);

/** Menus of one area in display order: each top-level menu followed by its children. */
export function orderMenus(menus: readonly Menu[], area: MenuArea): { menu: Menu; depth: 0 | 1 }[] {
  const inArea = menus.filter((menu) => menu.area === area);
  const roots = inArea.filter((menu) => !menu.parentId).sort(bySortOrder);
  return roots.flatMap((root) => [
    { menu: root, depth: 0 as const },
    ...inArea
      .filter((menu) => menu.parentId === root.id)
      .sort(bySortOrder)
      .map((menu) => ({ menu, depth: 1 as const })),
  ]);
}
