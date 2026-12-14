'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect } from 'react';
import { Spinner } from '@/components/atoms';
import { ROUTES } from '@/config/routes';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectAuthStatus, selectSignOutReason } from '../selectors';
import { currentUserRequested } from '../slice';

/**
 * Wraps every authenticated page:
 *  - loads the current user once (the HttpOnly cookie is sent automatically),
 *  - redirects to the login page when there is no valid session.
 * This is UX — the backend still authorizes every API call.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const t = useTranslations('common');
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const status = useAppSelector(selectAuthStatus);
  const signOutReason = useAppSelector(selectSignOutReason);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(currentUserRequested());
    }
  }, [status, dispatch]);

  useEffect(() => {
    if (status !== 'unauthenticated') {
      return;
    }
    if (signOutReason === 'logout') {
      router.replace(ROUTES.login);
    } else {
      router.replace({
        pathname: ROUTES.login,
        query: { next: pathname, ...(signOutReason ? { reason: signOutReason } : {}) },
      });
    }
  }, [status, signOutReason, pathname, router]);

  if (status !== 'authenticated') {
    return (
      <div className="flex min-h-screen items-center justify-center text-brand-600">
        <Spinner size="lg" label={t('loading')} />
      </div>
    );
  }
  return children;
}
