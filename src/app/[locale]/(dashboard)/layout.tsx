import type { ReactNode } from 'react';
import { LanguageSwitcher } from '@/components/molecules';
import { AppHeader } from '@/components/organisms';
import { DashboardTemplate } from '@/components/templates';
import { env } from '@/config/env';
import { AuthGuard, MainNavigation, UserMenu } from '@/features/auth';

/** Shared layout of every authenticated page. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <DashboardTemplate
        header={
          <AppHeader
            title={env.appName}
            actions={
              <>
                <LanguageSwitcher className="w-40" />
                <UserMenu />
              </>
            }
          />
        }
        sidebar={<MainNavigation />}
      >
        {children}
      </DashboardTemplate>
    </AuthGuard>
  );
}
