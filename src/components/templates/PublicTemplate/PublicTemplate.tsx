import type { ReactNode } from 'react';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { Logo } from '@/components/atoms';
import { MobileMenu } from '@/components/organisms';

export interface PublicTemplateProps {
  appName: string;
  /** One sentence about the application (footer). */
  description: string;
  /** Desktop menu (horizontal). */
  navigation: ReactNode;
  /** Mobile & tablet menu content (vertical menu + preferences). */
  mobileNavigation: ReactNode;
  /** Right side of the header on every device (e.g. the sign-in button). */
  actions: ReactNode;
  /** Tablet & desktop only (e.g. theme + language switch). */
  preferences: ReactNode;
  menuLabel: string;
  closeMenuLabel: string;
  /** Footer link columns. */
  footerColumns: ReactNode;
  copyright: string;
  children: ReactNode;
}

/**
 * Layout of the public website (before sign-in):
 *   mobile  → logo, sign-in button, menu button (menu + preferences slide in)
 *   tablet  → + theme & language in the header, menu still in the slide-in panel
 *   desktop → full horizontal menu
 */
export function PublicTemplate({
  appName,
  description,
  navigation,
  mobileNavigation,
  actions,
  preferences,
  menuLabel,
  closeMenuLabel,
  footerColumns,
  copyright,
  children,
}: PublicTemplateProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 tablet:px-6">
          <Link
            href={ROUTES.home}
            className="min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            <Logo name={appName} />
          </Link>
          <div className="hidden flex-1 justify-center desktop:flex">{navigation}</div>
          <div className="ml-auto flex items-center gap-2 desktop:ml-0">
            <div className="flex items-center gap-2 max-tablet:hidden">{preferences}</div>
            {actions}
            <div className="desktop:hidden">
              <MobileMenu label={menuLabel} closeLabel={closeMenuLabel}>
                {mobileNavigation}
              </MobileMenu>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 tablet:grid-cols-2 tablet:px-6 desktop:grid-cols-4">
          <div className="space-y-3 desktop:col-span-2">
            <Logo name={appName} />
            <p className="max-w-sm text-sm text-fg-muted">{description}</p>
          </div>
          {footerColumns}
        </div>
        <div className="border-t border-line">
          <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-fg-muted tablet:px-6">
            {copyright}
          </p>
        </div>
      </footer>
    </div>
  );
}
