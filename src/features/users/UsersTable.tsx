'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Avatar, Badge, Button, Icon, Select } from '@/components/atoms';
import { Alert, Pagination, SearchInput } from '@/components/molecules';
import { ConfirmButton, DataTable, type DataTableColumn, Modal } from '@/components/organisms';
import { PERMISSIONS } from '@/config/permissions';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useHasAnyPermission, useHasPermission } from '../auth/auth.permissions';
import { RoleBadges } from '../auth/RoleBadges';
import { selectCurrentUser } from '../auth/auth.slice';
import { CreateUserForm } from './CreateUserForm';
import { EditUserForm } from './EditUserForm';
import {
  assignableRolesRequested,
  createReset,
  deleteRequested,
  editReset,
  listRequested,
  mfaResetRequested,
  pageChanged,
  roleFilterChanged,
  searchChanged,
  selectCreateUserState,
  selectEditUserState,
  selectUsersState,
  updateRequested,
} from './users.slice';
import type { User } from './users.types';

/** User administration: search, filter by role, add, edit, (de)activate and delete. */
export function UsersTable() {
  const t = useTranslations('users');
  const tCommon = useTranslations('common');
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const currentUser = useAppSelector(selectCurrentUser);
  const { items, meta, query, loading, error, pendingIds, assignableRoles } =
    useAppSelector(selectUsersState);
  const { savedId } = useAppSelector(selectEditUserState);
  const { lastCreatedId } = useAppSelector(selectCreateUserState);
  const canCreate = useHasPermission(PERMISSIONS.users.create);
  const canUpdate = useHasPermission(PERMISSIONS.users.update);
  const canDelete = useHasPermission(PERMISSIONS.users.delete);
  const canAssignRoles = useHasAnyPermission(PERMISSIONS.users.create, PERMISSIONS.users.update);
  const [editing, setEditing] = useState<User | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    dispatch(listRequested());
  }, [dispatch]);

  useEffect(() => {
    if (canAssignRoles) {
      dispatch(assignableRolesRequested());
    }
  }, [canAssignRoles, dispatch]);

  const openEditor = (user: User) => {
    dispatch(editReset());
    setEditing(user);
  };
  const openCreate = () => {
    dispatch(createReset());
    setCreating(true);
  };

  const addButton = canCreate ? (
    <Button onClick={openCreate} className="max-tablet:w-full">
      <Icon name="user-plus" size={18} />
      {t('create.title')}
    </Button>
  ) : null;

  const columns: DataTableColumn<User>[] = [
    {
      key: 'name',
      header: t('table.name'),
      cell: (user) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={user.fullName} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-fg">
              {user.fullName}
              {user.id === currentUser?.id && (
                <span className="ml-1.5 text-xs font-normal text-fg-muted">({t('you')})</span>
              )}
            </p>
            <p className="truncate text-xs text-fg-muted">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'roles',
      header: t('table.roles'),
      cell: (user) => <RoleBadges roles={user.roles} />,
    },
    {
      key: 'status',
      header: t('table.status'),
      cell: (user) => (
        <div className="flex flex-wrap gap-1">
          <Badge tone={user.isActive ? 'success' : 'neutral'} dot>
            {user.isActive ? t('status.active') : t('status.inactive')}
          </Badge>
          {user.mfaEnabled && (
            <Badge tone="info" title={t('status.mfaHint')}>
              {t('status.mfa')}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'lastLogin',
      header: t('table.lastLogin'),
      visibleFrom: 'desktop',
      cell: (user) =>
        user.lastLoginAt
          ? format.dateTime(new Date(user.lastLoginAt), { dateStyle: 'medium', timeStyle: 'short' })
          : '—',
    },
    {
      key: 'actions',
      header: <span className="sr-only">{tCommon('actions')}</span>,
      align: 'right',
      mobile: 'actions',
      cell: (user) => {
        // The backend rejects changing your own roles/status or deleting yourself.
        if (user.id === currentUser?.id) {
          return null;
        }
        const pending = pendingIds.includes(user.id);
        return (
          <div className="flex justify-end gap-1">
            {canUpdate && (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  iconOnly
                  aria-label={`${tCommon('edit')}: ${user.fullName}`}
                  title={tCommon('edit')}
                  disabled={pending}
                  onClick={() => openEditor(user)}
                >
                  <Icon name="pencil" size={16} />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  iconOnly
                  aria-label={`${user.isActive ? t('actions.deactivate') : t('actions.activate')}: ${user.fullName}`}
                  title={user.isActive ? t('actions.deactivate') : t('actions.activate')}
                  loading={pending}
                  onClick={() =>
                    dispatch(
                      updateRequested({ id: user.id, changes: { isActive: !user.isActive } }),
                    )
                  }
                >
                  <Icon name="power" size={16} />
                </Button>
                {user.mfaEnabled && (
                  <ConfirmButton
                    size="sm"
                    variant="ghost"
                    iconOnly
                    aria-label={`${t('actions.resetMfa')}: ${user.fullName}`}
                    title={t('actions.resetMfa')}
                    disabled={pending}
                    confirmTitle={t('resetMfaTitle', { name: user.fullName })}
                    confirmDescription={t('resetMfaDescription')}
                    confirmLabel={t('actions.resetMfa')}
                    onConfirm={() => dispatch(mfaResetRequested(user.id))}
                  >
                    <Icon name="key" size={16} />
                  </ConfirmButton>
                )}
              </>
            )}
            {canDelete && (
              <ConfirmButton
                size="sm"
                variant="ghost"
                iconOnly
                aria-label={`${tCommon('delete')}: ${user.fullName}`}
                title={tCommon('delete')}
                className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-500/10"
                disabled={pending}
                confirmTitle={t('deleteTitle', { name: user.fullName })}
                confirmDescription={t('deleteDescription')}
                confirmLabel={tCommon('delete')}
                onConfirm={() => dispatch(deleteRequested(user.id))}
              >
                <Icon name="trash" size={16} />
              </ConfirmButton>
            )}
          </div>
        );
      },
    },
  ];

  const filtered = Boolean(query.search || query.roleId);

  return (
    <div className="space-y-4">
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <DataTable
        caption={t('table.caption')}
        columns={columns}
        rows={items}
        getRowKey={(user) => user.id}
        loading={loading}
        emptyIcon={filtered ? 'search' : 'users'}
        emptyMessage={filtered ? tCommon('noResults') : t('table.empty')}
        emptyDescription={filtered ? tCommon('noResultsHint') : undefined}
        emptyAction={filtered ? undefined : addButton}
        toolbar={
          <>
            <SearchInput
              aria-label={tCommon('search')}
              placeholder={t('searchPlaceholder')}
              value={query.search}
              onChange={(event) => dispatch(searchChanged(event.target.value))}
              className="w-full tablet:max-w-xs tablet:flex-1"
            />
            {assignableRoles.length > 0 && (
              <Select
                aria-label={t('roleFilter')}
                compact
                className="w-full tablet:w-48"
                value={query.roleId}
                options={[
                  { value: '', label: t('allRoles') },
                  ...assignableRoles.map((role) => ({ value: role.id, label: role.name })),
                ]}
                onChange={(event) => dispatch(roleFilterChanged(event.target.value))}
              />
            )}
            <div className="tablet:ml-auto">{addButton}</div>
          </>
        }
        footer={
          meta && meta.total > 0 ? (
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              disabled={loading}
              onPageChange={(page) => dispatch(pageChanged(page))}
            />
          ) : undefined
        }
      />

      <Modal
        open={creating && lastCreatedId === null}
        size="lg"
        title={t('create.title')}
        description={t('create.subtitle')}
        closeLabel={tCommon('close')}
        onClose={() => setCreating(false)}
      >
        <CreateUserForm onCancel={() => setCreating(false)} />
      </Modal>

      <Modal
        open={editing !== null && savedId === null}
        size="lg"
        title={editing ? t('edit.title', { name: editing.fullName }) : ''}
        closeLabel={tCommon('close')}
        onClose={() => setEditing(null)}
      >
        {editing && <EditUserForm user={editing} onCancel={() => setEditing(null)} />}
      </Modal>
    </div>
  );
}
