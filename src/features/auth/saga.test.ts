import { AxiosError, AxiosHeaders } from 'axios';
import { call, put } from 'redux-saga/effects';
import { toApiError } from '@/lib/http/errors';
import { authApi } from './api';
import { handleLogin, handleLogout } from './saga';
import {
  authReducer,
  initialAuthState,
  loginFailed,
  loginRequested,
  loginSucceeded,
  signedOut,
} from './slice';
import type { User } from './types';

const user: User = {
  id: 'u1',
  email: 'budi@example.com',
  fullName: 'Budi',
  role: 'user',
  isActive: true,
  preferredLanguage: 'id',
  lastLoginAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};
const credentials = { email: 'budi@example.com', password: 'secret' };

describe('auth saga', () => {
  it('logs in: calls the API then stores the user', () => {
    const saga = handleLogin(loginRequested(credentials));

    expect(saga.next().value).toEqual(call(authApi.login, credentials));
    expect(saga.next({ user, expiresIn: 900 }).value).toEqual(put(loginSucceeded(user)));
    expect(saga.next().done).toBe(true);
  });

  it('puts a translated API error when login fails', () => {
    const saga = handleLogin(loginRequested(credentials));
    saga.next();
    const error = new AxiosError('401', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: {
        success: false,
        error: { code: 'AUTH_INVALID_CREDENTIALS', message: 'Email atau kata sandi salah.' },
        requestId: 'req-1',
      },
    });

    const effect = saga.throw(error).value;

    expect(effect).toEqual(put(loginFailed(toApiError(error))));
    expect(toApiError(error)).toMatchObject({ code: 'AUTH_INVALID_CREDENTIALS', status: 401 });
  });

  it('signs out locally even if the logout request fails', () => {
    const saga = handleLogout();
    expect(saga.next().value).toEqual(call(authApi.logout));
    expect(saga.throw(new Error('network')).value).toEqual(put(signedOut('logout')));
  });
});

describe('auth reducer', () => {
  it('never stores the password in the state', () => {
    const state = authReducer(initialAuthState, loginRequested(credentials));
    expect(JSON.stringify(state)).not.toContain('secret');
  });

  it('clears the user on sign out', () => {
    const loggedIn = authReducer(initialAuthState, loginSucceeded(user));
    const state = authReducer(loggedIn, signedOut('session-expired'));
    expect(state.user).toBeNull();
    expect(state.status).toBe('unauthenticated');
    expect(state.signOutReason).toBe('session-expired');
  });
});
