'use client';

import { type ReactNode, useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { signedOut } from '@/features/auth/auth.slice';
import { serviceSuspected } from '@/features/serviceStatus/serviceStatus.slice';
import { onServiceUnavailable, onSessionExpired } from '@/lib/api';
import { makeStore } from './index';

export function StoreProvider({ children }: { children: ReactNode }) {
  // Lazy initializer: the store is created once per mounted app (per browser tab).
  const [store] = useState(makeStore);

  // When the HTTP client cannot refresh the session, reflect it in the state;
  // AuthGuard then redirects to the login page.
  useEffect(() => onSessionExpired(() => store.dispatch(signedOut('session-expired'))), [store]);

  // A request failed as if the API were down: features/serviceStatus checks and, if so,
  // shows the "temporarily unavailable" notice and reconnects automatically.
  useEffect(() => onServiceUnavailable(() => store.dispatch(serviceSuspected())), [store]);

  return <Provider store={store}>{children}</Provider>;
}
