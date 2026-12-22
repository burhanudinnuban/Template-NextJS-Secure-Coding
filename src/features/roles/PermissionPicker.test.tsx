import { fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import en from '@/i18n/messages/en.json';
import { PermissionPicker } from './PermissionPicker';
import type { PermissionGroup } from './roles.types';

const groups: PermissionGroup[] = [
  {
    group: 'users',
    label: 'Users',
    permissions: [
      { code: 'users.read', label: 'View users', superadminOnly: false },
      { code: 'users.update', label: 'Edit users', superadminOnly: false },
    ],
  },
  {
    group: 'roles',
    label: 'Roles',
    permissions: [
      { code: 'roles.read', label: 'View roles', superadminOnly: true },
      { code: 'roles.manage', label: 'Manage roles', superadminOnly: true },
    ],
  },
];

function renderPicker(grantable: string[], onChange = vi.fn()) {
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <PermissionPicker
        groups={groups}
        value={[]}
        onChange={onChange}
        grantable={new Set(grantable)}
      />
    </NextIntlClientProvider>,
  );
  return onChange;
}

const checkbox = (label: string) => screen.getByLabelText<HTMLInputElement>(label);

describe('PermissionPicker', () => {
  it('never offers superadmin-only permissions, even to a superadmin', () => {
    renderPicker(['users.read', 'users.update', 'roles.read', 'roles.manage']);

    expect(checkbox('View roles').disabled).toBe(true);
    expect(checkbox('Manage roles').disabled).toBe(true);
    expect(screen.getAllByText(/Super Administrator only/)).toHaveLength(2);
    expect(checkbox('View users').disabled).toBe(false);
  });

  it('disables permissions the current user does not hold', () => {
    renderPicker(['users.read']);

    expect(checkbox('View users').disabled).toBe(false);
    expect(checkbox('Edit users').disabled).toBe(true);
    expect(screen.getByText(/you do not hold this permission yourself/)).toBeTruthy();
  });

  it('"select all" only selects what may be granted', () => {
    const onChange = renderPicker(['users.read', 'roles.read', 'roles.manage']);
    const [usersSelectAll, rolesSelectAll] = screen.getAllByRole<HTMLInputElement>('checkbox', {
      name: 'Select all',
    });

    expect(rolesSelectAll.disabled).toBe(true);
    fireEvent.click(usersSelectAll);
    expect(onChange).toHaveBeenCalledWith(['users.read']);
  });
});
