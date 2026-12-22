import { flattenLinks, pickLabel, toNavigationItems } from './menu-items';
import type { MenuNode } from './navigation.types';

const node = (overrides: Partial<MenuNode>): MenuNode => ({
  id: overrides.code ?? 'x',
  code: 'x',
  labels: { id: 'Label ID', en: 'Label EN' },
  path: '/x',
  icon: null,
  external: false,
  children: [],
  ...overrides,
});

describe('toNavigationItems', () => {
  it('picks the label of the current language', () => {
    const [item] = toNavigationItems([node({ code: 'files', path: '/files' })], 'en');
    expect(item).toMatchObject({ label: 'Label EN', href: '/files', external: false });
  });

  it('drops unsafe links (stored XSS) and keeps groups only when they still have children', () => {
    const items = toNavigationItems(
      [
        node({ code: 'xss', path: 'javascript:alert(1)' }),
        node({
          code: 'group',
          path: null,
          children: [
            node({ code: 'evil', path: '//evil.example' }),
            node({ code: 'ok', path: '/ok' }),
          ],
        }),
        node({
          code: 'empty-group',
          path: null,
          children: [node({ code: 'bad', path: 'data:x' })],
        }),
      ],
      'id',
    );

    expect(items.map((item) => item.key)).toEqual(['group']);
    expect(items[0]?.href).toBeUndefined();
    expect(items[0]?.children?.map((child) => child.key)).toEqual(['ok']);
  });

  it('derives "external" from the validated href, not from the server flag', () => {
    const [internal, external] = toNavigationItems(
      [
        node({ code: 'a', path: '/a', external: true }),
        node({ code: 'b', path: 'https://example.com', external: false }),
      ],
      'id',
    );
    expect(internal.external).toBe(false);
    expect(external.external).toBe(true);
  });

  it('ignores unknown icon names', () => {
    const [known, unknown] = toNavigationItems(
      [node({ code: 'a', icon: 'users' }), node({ code: 'b', icon: '<svg onload=x>' })],
      'id',
    );
    expect(known.icon).toBe('users');
    expect(unknown.icon).toBeUndefined();
  });
});

describe('pickLabel', () => {
  it('falls back to another language, then to the code', () => {
    expect(pickLabel({ id: 'Beranda' }, 'en', 'home')).toBe('Beranda');
    expect(pickLabel({}, 'en', 'home')).toBe('home');
  });
});

describe('flattenLinks', () => {
  it('lists every link, including children of groups', () => {
    const items = toNavigationItems(
      [
        node({ code: 'a', path: '/a' }),
        node({ code: 'g', path: null, children: [node({ code: 'b', path: '/b' })] }),
      ],
      'id',
    );
    expect(flattenLinks(items).map((item) => item.href)).toEqual(['/a', '/b']);
  });
});
