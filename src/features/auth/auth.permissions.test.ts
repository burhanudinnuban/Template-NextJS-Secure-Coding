import { hasAllPermissions, hasAnyPermission } from './auth.permissions';

const held = new Set(['users.read', 'files.read']);

describe('permission helpers', () => {
  it('hasAllPermissions requires every permission', () => {
    expect(hasAllPermissions(held, ['users.read', 'files.read'])).toBe(true);
    expect(hasAllPermissions(held, ['users.read', 'users.delete'])).toBe(false);
    expect(hasAllPermissions(held, [])).toBe(true);
  });

  it('hasAnyPermission requires at least one permission', () => {
    expect(hasAnyPermission(held, ['roles.read', 'files.read'])).toBe(true);
    expect(hasAnyPermission(held, ['roles.read'])).toBe(false);
    expect(hasAnyPermission(held, [])).toBe(false);
  });
});
