import { loginRequested } from '@/features/auth/slice';
import { sanitizeAction } from './sanitize';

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
