import { loginRequested } from '@/features/auth/auth.slice';
import { sanitizeAction, sanitizeState } from './sanitize';

describe('sanitizeAction (Redux DevTools)', () => {
  it('redacts passwords from actions', () => {
    const action = loginRequested({ email: 'a@example.com', password: 'S3cret!' });

    expect(sanitizeAction(action).payload).toEqual({
      email: 'a@example.com',
      password: '[REDACTED]',
    });
    // The original action is not modified.
    expect(action.payload.password).toBe('S3cret!');
  });
});

describe('sanitizeState (Redux DevTools)', () => {
  it('redacts the MFA setup secret and recovery codes, keeps error codes', () => {
    const state = {
      auth: {
        mfa: {
          setup: { secret: 'JBSWY3DP', otpauthUri: 'otpauth://totp/x' },
          recoveryCodes: ['AAAAA-BBBBB'],
          error: { code: 'AUTH_MFA_INVALID_CODE' },
        },
      },
    };

    expect(sanitizeState(state).auth.mfa).toEqual({
      setup: { secret: '[REDACTED]', otpauthUri: '[REDACTED]' },
      recoveryCodes: '[REDACTED]',
      error: { code: 'AUTH_MFA_INVALID_CODE' },
    });
  });
});
