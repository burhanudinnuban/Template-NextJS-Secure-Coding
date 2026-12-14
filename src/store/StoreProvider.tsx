'use client';

import { type ReactNode, useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { signedOut } from '@/features/auth/slice';
import { onSessionExpired } from '@/lib/http/client';
import { makeStore } from './index';

export function StoreProvider({ children }: { children: ReactNode }) {
  // Lazy initializer: the store is created once per mounted app (per browser tab).
  const [store] = useState(makeStore);

  // When the HTTP client cannot refresh the session, reflect it in the state;
  // AuthGuard then redirects to the login page.
  useEffect(() => onSessionExpired(() => store.dispatch(signedOut('session-expired'))), [store]);

  return <Provider store={store}>{children}</Provider>;
}
