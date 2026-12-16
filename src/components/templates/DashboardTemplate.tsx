'use client';

import { type ReactNode, useState } from 'react';
import { ROUTES } from '@/config/routes';
import { Link, usePathname } from '@/i18n/navigation';
import { Logo } from '../atoms/Logo';
import { Drawer } from '../organisms/Drawer';
import { Topbar } from '../organisms/Topbar';

export interface DashboardTemplateProps {
  appName: string;
  /** Navigation (e.g. `<MainNavigation />`). */
  sidebar: ReactNode;
  /** Bottom of the sidebar (e.g. version, help link). */
  sidebarFooter?: ReactNode;
  /** Right side of the top bar: theme, language, user menu. */
  topbarActions: ReactNode;
  /** Left side of the top bar, after the logo (e.g. a global search). */
  topbarStart?: ReactNode;
  menuLabel: string;
  closeMenuLabel: string;
  children: ReactNode;
}

function SidebarFrame({
  appName,
  footer,
  children,
}: {
  appName: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center border-b border-white/10 px-5">
        <Link
          href={ROUTES.dashboard}
          className="min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-white"
        >
          <Logo name={appName} tone="dark" />
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto py-5">{children}</div>
      {footer && <div className="border-t border-white/10 px-5 py-4">{footer}</div>}
    </div>
  );
}

/**
 * Layout of every authenticated page:
 *   mobile & tablet → top bar with a menu button + logo; navigation slides in as a drawer
 *   desktop         → fixed dark sidebar (with the logo) on the left, content on the right
 */
export function DashboardTemplate({
  appName,
  sidebar,
  sidebarFooter,
  topbarActions,
  topbarStart,
  menuLabel,
  closeMenuLabel,
  children,
}: DashboardTemplateProps) {
  const pathname = usePathname();
  // The drawer remembers the page it was opened on: navigating closes it by itself.
  const [drawerOpenOn, setDrawerOpenOn] = useState<string | null>(null);

  return (
    <div className="min-h-dvh bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-brand-950 text-white desktop:block dark:border-r dark:border-white/5">
        <SidebarFrame appName={appName} footer={sidebarFooter}>
          {sidebar}
        </SidebarFrame>
      </aside>

      <Drawer
        open={drawerOpenOn === pathname}
        onClose={() => setDrawerOpenOn(null)}
        label={menuLabel}
        closeLabel={closeMenuLabel}
      >
        <SidebarFrame appName={appName} footer={sidebarFooter}>
          {sidebar}
        </SidebarFrame>
      </Drawer>

      <div className="flex min-h-dvh flex-col desktop:pl-64">
        <Topbar
          onMenuClick={() => setDrawerOpenOn(pathname)}
          menuLabel={menuLabel}
          start={
            <div className="flex min-w-0 items-center gap-4">
              {/* The sidebar shows the logo on desktop. */}
              <Link
                href={ROUTES.dashboard}
                className="min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-brand-600 desktop:hidden"
              >
                <Logo name={appName} />
              </Link>
              {topbarStart}
            </div>
          }
          actions={topbarActions}
        />
        <main className="flex-1 px-4 py-6 tablet:px-6 tablet:py-8 desktop:px-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
