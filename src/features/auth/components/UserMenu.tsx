'use client';

import { useTranslations } from 'next-intl';
import { Badge, Button } from '@/components/atoms';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '../selectors';
import { logoutRequested } from '../slice';

export function UserMenu() {
  const t = useTranslations('auth');
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);

  if (!user) {
    return null;
  }
  return (
    <div className="flex items-center gap-3">
      <div className="text-right leading-tight">
        <p className="text-sm font-medium text-slate-800">{user.fullName}</p>
        <Badge tone={user.role === 'admin' ? 'info' : 'neutral'}>{t(`roles.${user.role}`)}</Badge>
      </div>
      <Button variant="secondary" size="sm" onClick={() => dispatch(logoutRequested())}>
        {t('logout')}
      </Button>
    </div>
  );
}
