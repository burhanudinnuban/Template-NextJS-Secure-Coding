import type { ReactNode } from 'react';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { Icon } from '../atoms/Icon';
import { Logo } from '../atoms/Logo';
import { LanguageSwitcher } from '../molecules/LanguageSwitcher';
import { ThemeSwitcher } from '../molecules/ThemeSwitcher';

export interface AuthTemplateProps {
  appName: string;
  /** Text of the "back to the website" link. */
  backLabel: string;
  /** Brand panel (desktop only). */
  panelTitle: string;
  panelSubtitle: string;
  highlights: string[];
  copyright: string;
  /** The page: heading + form. */
  children: ReactNode;
}

/**
 * Layout for unauthenticated pages (login, forgot / reset password):
 *   mobile  → full-width form under a compact header
 *   tablet  → form in a centred card
 *   desktop → split screen: brand panel left, form right
 */
export function AuthTemplate({
  appName,
  backLabel,
  panelTitle,
  panelSubtitle,
  highlights,
  copyright,
  children,
}: AuthTemplateProps) {
  return (
    <div className="flex min-h-dvh bg-canvas">
      {/* ---------- Brand panel (desktop) ---------- */}
      <aside className="relative hidden w-[46%] max-w-2xl flex-col justify-between overflow-hidden bg-brand-950 p-12 text-white desktop:flex">
        <div
          aria-hidden="true"
          className="absolute -top-32 -right-24 size-[28rem] rounded-full bg-brand-600/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-brand-400/15 blur-3xl"
        />
        <Link
          href={ROUTES.home}
          className="relative w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-white"
        >
          <Logo name={appName} tone="dark" />
        </Link>
        <div className="relative max-w-md space-y-6">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight">{panelTitle}</h2>
          <p className="text-base text-brand-100/80">{panelSubtitle}</p>
          <ul className="space-y-3">
            {highlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-3 text-sm text-brand-50">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/10 text-brand-200">
                  <Icon name="check" size={12} />
                </span>
                {highlight}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-brand-200/70">{copyright}</p>
      </aside>

      {/* ---------- Form side ---------- */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 px-4 py-4 tablet:px-6">
          <Link
            href={ROUTES.home}
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-brand-600 desktop:hidden"
          >
            <Logo name={appName} nameClassName="max-tablet:sr-only" />
          </Link>
          <Link
            href={ROUTES.home}
            className="hidden items-center gap-1.5 rounded-lg text-sm font-medium text-fg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-600 desktop:inline-flex"
          >
            <Icon name="arrow-left" size={16} />
            {backLabel}
          </Link>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <LanguageSwitcher className="w-52" />
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 pt-4 pb-12 tablet:px-6">
          <div className="w-full max-w-sm tablet:max-w-md tablet:rounded-2xl tablet:border tablet:border-line tablet:bg-surface tablet:p-8 tablet:shadow-sm desktop:max-w-sm desktop:border-0 desktop:bg-transparent desktop:p-0 desktop:shadow-none">
            {children}
          </div>
        </main>

        <footer className="flex flex-col items-center gap-2 px-4 pb-6 text-xs text-fg-muted desktop:hidden">
          <Link
            href={ROUTES.home}
            className="inline-flex items-center gap-1 font-medium hover:text-fg"
          >
            <Icon name="arrow-left" size={14} />
            {backLabel}
          </Link>
          <p>{copyright}</p>
        </footer>
      </div>
    </div>
  );
}
