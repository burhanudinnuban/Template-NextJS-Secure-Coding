'use client';

import { useTranslations } from 'next-intl';
import { Avatar, Icon, Show } from '@/components/atoms';
import { LanguageSwitcher, ThemeSwitcher } from '@/components/molecules';
import { Dropdown, dropdownItemClassName } from '@/components/organisms';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { RoleBadges } from './RoleBadges';
import { logoutRequested, selectCurrentUser } from './auth.slice';

/**
 * Account menu in the top bar: avatar (+ name from tablet up), profile link and sign out.
 * On phones it also holds the theme and language switch (no room in the top bar).
 */
export function UserMenu() {
  const t = useTranslations('auth');
  const tNav = useTranslations('nav');
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);

  if (!user) {
    return null;
  }
  return (
    <Dropdown
      label={tNav('userMenu')}
      trigger={
        <>
          <Avatar name={user.fullName} size="sm" />
          <span className="hidden max-w-40 min-w-0 text-left leading-tight tablet:block">
            <span className="block truncate text-sm font-medium text-fg">{user.fullName}</span>
            <span className="block truncate text-xs text-fg-muted">
              {user.roles.map((role) => role.name).join(', ')}
            </span>
          </span>
          <Icon name="chevron-down" size={16} className="hidden text-fg-subtle tablet:block" />
        </>
      }
    >
      <div className="flex items-center gap-3 px-3 py-2.5">
        <Avatar name={user.fullName} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-fg">{user.fullName}</p>
          <p className="truncate text-xs text-fg-muted">{user.email}</p>
        </div>
      </div>
      <div className="px-3 pb-2.5">
        <RoleBadges roles={user.roles} />
      </div>
      <div className="my-1 border-t border-line" />
      <Link href={ROUTES.profile} className={dropdownItemClassName}>
        <Icon name="user" size={18} className="text-fg-subtle" />
        {tNav('profile')}
      </Link>
      <Show on="mobile" className="space-y-2 px-3 py-2">
        <p className="text-xs font-medium text-fg-muted">{tNav('preferences')}</p>
        <ThemeSwitcher />
        <LanguageSwitcher />
      </Show>
      <div className="my-1 border-t border-line" />
      <button
        type="button"
        onClick={() => dispatch(logoutRequested())}
        className={`${dropdownItemClassName} text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-500/10`}
      >
        <Icon name="logout" size={18} />
        {t('logout')}
      </button>
    </Dropdown>
  );
}
