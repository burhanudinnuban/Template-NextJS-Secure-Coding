/**
 * A navigation entry from the backend (mirrors `MenuNodeDto`). Menus are configured by
 * administrators at runtime, so everything here is treated as untrusted until it has been
 * converted with `toNavigationItems()`.
 */
export interface MenuNode {
  id: string;
  code: string;
  /** One label per language, e.g. `{ id: 'Pengguna', en: 'Users' }`. */
  labels: Record<string, string>;
  path: string | null;
  icon: string | null;
  external: boolean;
  children: MenuNode[];
}

export type NavigationStatus = 'idle' | 'loading' | 'loaded' | 'failed';
