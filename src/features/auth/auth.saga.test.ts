import { AxiosError, AxiosHeaders } from 'axios';
import { call, put } from 'redux-saga/effects';
import { toApiError } from '@/lib/api';
import { withCaptcha } from '@/lib/captcha';
import { authApi } from './auth.api';
import { handleLogin, handleLogout, handleMfaEnable, handleMfaLogin } from './auth.saga';
import {
  authReducer,
  initialAuthState,
  currentUserRefreshRequested,
  loginFailed,
  loginMfaRequired,
  loginRequested,
  loginSucceeded,
  mfaEnabled,
  mfaEnableRequested,
  mfaFlowReset,
  mfaLoginCancelled,
  mfaLoginFailed,
  mfaLoginRequested,
  mfaSetupStarted,
  resetPasswordRequested,
  signedOut,
} from './auth.slice';
import type { CurrentUser, LoginPayload, LoginResult } from './auth.types';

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
const credentials = { email: 'budi@example.com', password: 'secret' };

describe('auth saga', () => {
  it('logs in: calls the API then stores the user', () => {
    const saga = handleLogin(loginRequested(credentials));

    expect(saga.next().value).toEqual(
      call(withCaptcha<LoginPayload, LoginResult>, authApi.login, credentials),
    );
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

  it('asks for the second factor when the login answers 202', () => {
    const saga = handleLogin(loginRequested(credentials));
    saga.next();

    expect(saga.next({ mfaRequired: true, expiresIn: 300 }).value).toEqual(put(loginMfaRequired()));
    expect(saga.next().done).toBe(true);
  });

  it('completes the sign-in with a code', () => {
    const saga = handleMfaLogin(mfaLoginRequested({ code: '123456' }));

    expect(saga.next().value).toEqual(call(authApi.verifyMfaLogin, { code: '123456' }));
    expect(saga.next({ user, expiresIn: 900 }).value).toEqual(put(loginSucceeded(user)));
  });

  it('reloads permissions after MFA was enabled', () => {
    const payload = { code: '123456', currentPassword: 'secret' };
    const saga = handleMfaEnable(mfaEnableRequested(payload));

    expect(saga.next().value).toEqual(call(authApi.mfaEnable, payload));
    expect(saga.next(['AAAAA-BBBBB']).value).toEqual(put(mfaEnabled(['AAAAA-BBBBB'])));
    expect(saga.next().value).toEqual(put(currentUserRefreshRequested()));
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

  it('keeps the code step after a wrong code, returns to the password when the challenge ended', () => {
    const pending = authReducer(initialAuthState, loginMfaRequired());
    expect(pending.login.mfaPending).toBe(true);

    const error = (code: string) => ({
      code,
      message: '',
      status: 400,
      requestId: null,
      fieldErrors: [],
    });
    expect(
      authReducer(pending, mfaLoginFailed(error('AUTH_MFA_INVALID_CODE'))).login.mfaPending,
    ).toBe(true);
    expect(
      authReducer(pending, mfaLoginFailed(error('AUTH_MFA_CHALLENGE_EXPIRED'))).login.mfaPending,
    ).toBe(false);
    expect(authReducer(pending, mfaLoginCancelled()).login.mfaPending).toBe(false);
  });

  it('never keeps the MFA secret or the codes after the flow ends', () => {
    const withSecret = authReducer(
      initialAuthState,
      mfaSetupStarted({ secret: 'JBSWY3DPEHPK3PXP', otpauthUri: 'otpauth://totp/x' }),
    );
    const enabled = authReducer(withSecret, mfaEnabled(['AAAAA-BBBBB']));
    expect(enabled.mfa.setup).toBeNull();

    const state = authReducer(enabled, mfaFlowReset());
    expect(JSON.stringify(state)).not.toMatch(/JBSWY3DPEHPK3PXP|AAAAA-BBBBB/);
  });

  it('clears the user on sign out', () => {
    const loggedIn = authReducer(initialAuthState, loginSucceeded(user));
    const state = authReducer(loggedIn, signedOut('session-expired'));
    expect(state.user).toBeNull();
    expect(state.status).toBe('unauthenticated');
    expect(state.signOutReason).toBe('session-expired');
  });

  it('never stores the password-reset token in the state', () => {
    const state = authReducer(
      initialAuthState,
      resetPasswordRequested({ token: 'reset-token-value', newPassword: 'N3w-Passw0rd!' }),
    );
    expect(JSON.stringify(state)).not.toContain('reset-token-value');
    expect(JSON.stringify(state)).not.toContain('N3w-Passw0rd!');
  });

  it('forgets permissions on sign out', () => {
    const loggedIn = authReducer(initialAuthState, loginSucceeded(user));
    expect(authReducer(loggedIn, signedOut('logout')).user?.permissions).toBeUndefined();
  });
});
