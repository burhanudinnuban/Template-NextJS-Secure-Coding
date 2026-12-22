import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { rootReducer } from '@/store/root-reducer';
import { loginSucceeded } from './auth.slice';
import type { CurrentUser } from './auth.types';
import { PermissionGate } from './PermissionGate';

const user: CurrentUser = {
  id: 'u1',
  email: 'budi@example.com',
  fullName: 'Budi',
  roles: [{ id: 'r1', code: 'user', name: 'User' }],
  permissions: ['files.read'],
  isActive: true,
  preferredLanguage: 'id',
  lastLoginAt: null,
  mfaEnabled: false,
  mfaRequired: false,
  mfaEnrollmentRequired: false,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function renderWithUser(ui: ReactNode) {
  const store = configureStore({ reducer: rootReducer });
  store.dispatch(loginSucceeded(user));
  return render(
    <Provider store={store}>
      <NextIntlClientProvider locale="en" messages={{ errors: { FORBIDDEN: 'No access' } }}>
        {ui}
      </NextIntlClientProvider>
    </Provider>,
  );
}

describe('PermissionGate', () => {
  it('renders the content when the user holds the permission', () => {
    renderWithUser(<PermissionGate allOf={['files.read']}>secret content</PermissionGate>);
    expect(screen.getByText('secret content')).toBeTruthy();
  });

  it('shows "no access" instead of the content otherwise', () => {
    renderWithUser(<PermissionGate allOf={['users.read']}>secret content</PermissionGate>);
    expect(screen.queryByText('secret content')).toBeNull();
    expect(screen.getByRole('alert').textContent).toBe('No access');
  });

  it('can hide the content silently (fallback={null})', () => {
    const { container } = renderWithUser(
      <PermissionGate anyOf={['users.update', 'users.delete']} fallback={null}>
        button
      </PermissionGate>,
    );
    expect(container.textContent).toBe('');
  });
});
