'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Badge, Button, Input } from '@/components/atoms';
import { Alert, ConfirmButton, Pagination } from '@/components/molecules';
import { DataTable, type DataTableColumn } from '@/components/organisms';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '../../auth/selectors';
import { selectUsersState } from '../selectors';
import {
  deleteRequested,
  listRequested,
  pageChanged,
  searchChanged,
  updateRequested,
} from '../slice';
import type { User } from '../types';

export function UsersTable() {
  const t = useTranslations('users');
  const tCommon = useTranslations('common');
  const tRoles = useTranslations('auth.roles');
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const currentUser = useAppSelector(selectCurrentUser);
  const { items, meta, query, loading, error, pendingIds, actionError } =
    useAppSelector(selectUsersState);

  useEffect(() => {
    dispatch(listRequested());
  }, [dispatch]);

  const columns: DataTableColumn<User>[] = [
    {
      key: 'name',
      header: t('table.name'),
      cell: (user) => (
        <div>
          <p className="font-medium">
            {user.fullName}
            {user.id === currentUser?.id && (
              <span className="ml-1 text-xs text-slate-500">({t('you')})</span>
            )}
          </p>
          <p className="text-xs text-slate-500">{user.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: t('table.role'),
      cell: (user) => (
        <Badge tone={user.role === 'admin' ? 'info' : 'neutral'}>{tRoles(user.role)}</Badge>
      ),
    },
    {
      key: 'status',
      header: t('table.status'),
      cell: (user) => (
        <Badge tone={user.isActive ? 'success' : 'danger'}>
          {user.isActive ? t('status.active') : t('status.inactive')}
        </Badge>
      ),
    },
    {
      key: 'lastLogin',
      header: t('table.lastLogin'),
      cell: (user) =>
        user.lastLoginAt
          ? format.dateTime(new Date(user.lastLoginAt), { dateStyle: 'medium', timeStyle: 'short' })
          : '—',
    },
    {
      key: 'actions',
      header: <span className="sr-only">{tCommon('actions')}</span>,
      className: 'text-right',
      cell: (user) => {
        // The backend rejects self-deactivation/deletion; hide the buttons as well.
        if (user.id === currentUser?.id) {
          return null;
        }
        const pending = pendingIds.includes(user.id);
        return (
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="secondary"
              loading={pending}
              onClick={() =>
                dispatch(updateRequested({ id: user.id, changes: { isActive: !user.isActive } }))
              }
            >
              {user.isActive ? t('actions.deactivate') : t('actions.activate')}
            </Button>
            <ConfirmButton
              size="sm"
              disabled={pending}
              confirmLabel={tCommon('confirm')}
              onConfirm={() => dispatch(deleteRequested(user.id))}
            >
              {tCommon('delete')}
            </ConfirmButton>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <Input
        type="search"
        aria-label={tCommon('search')}
        placeholder={t('searchPlaceholder')}
        maxLength={100}
        value={query.search}
        onChange={(event) => dispatch(searchChanged(event.target.value))}
        className="max-w-sm"
      />
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      {actionError && <Alert variant="error">{errorMessage(actionError)}</Alert>}
      <DataTable
        caption={t('table.caption')}
        columns={columns}
        rows={items}
        getRowKey={(user) => user.id}
        loading={loading}
        emptyMessage={t('table.empty')}
      />
      {meta && (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          disabled={loading}
          onPageChange={(page) => dispatch(pageChanged(page))}
        />
      )}
    </div>
  );
}
