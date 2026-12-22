'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Icon } from '@/components/atoms';
import { Alert, SearchInput } from '@/components/molecules';
import { ConfirmButton, DataTable, type DataTableColumn, Modal } from '@/components/organisms';
import { PERMISSIONS } from '@/config/permissions';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useHasPermission } from '../auth/auth.permissions';
import { RoleForm } from './RoleForm';
import {
  deleteRequested,
  rolesRequested,
  saveReset,
  selectRoleSaveState,
  selectRolesState,
} from './roles.slice';
import type { Role } from './roles.types';

/** `undefined` = editor closed, `null` = new role. */
type Editing = Role | null | undefined;

export function RolesManager() {
  const t = useTranslations('roles');
  const tCommon = useTranslations('common');
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const canManage = useHasPermission(PERMISSIONS.roles.manage);
  const { items, loading, error, pendingIds } = useAppSelector(selectRolesState);
  const { savedId } = useAppSelector(selectRoleSaveState);
  const [editing, setEditing] = useState<Editing>(undefined);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(rolesRequested());
  }, [dispatch]);

  // The list is small (all roles are loaded at once): filter in the browser.
  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term
      ? items.filter((role) =>
          [role.name, role.code, role.description ?? ''].some((text) =>
            text.toLowerCase().includes(term),
          ),
        )
      : items;
  }, [items, search]);

  // Close the editor once the role has been saved.
  const isEditorOpen = editing !== undefined && savedId === null;

  const openEditor = (role: Role | null) => {
    dispatch(saveReset());
    setEditing(role);
  };

  const addButton = canManage ? (
    <Button onClick={() => openEditor(null)} className="max-tablet:w-full">
      <Icon name="plus" size={18} />
      {t('add')}
    </Button>
  ) : null;

  const columns: DataTableColumn<Role>[] = [
    {
      key: 'name',
      header: t('table.name'),
      cell: (role) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
            <Icon name="shield" size={18} />
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-fg">{role.name}</p>
            <p className="truncate text-xs text-fg-muted">
              <code>{role.code}</code>
              {role.description && ` · ${role.description}`}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      header: t('table.type'),
      cell: (role) => (
        <div className="flex flex-wrap gap-1">
          {role.isSystem ? (
            <Badge tone="info">{t('type.system')}</Badge>
          ) : (
            <Badge>{t('type.custom')}</Badge>
          )}
          {role.mfaRequired && <Badge tone="warning">{t('type.mfaRequired')}</Badge>}
        </div>
      ),
    },
    {
      key: 'permissions',
      header: t('table.permissions'),
      cell: (role) =>
        role.grantsAllPermissions ? (
          <Badge tone="success">{t('allPermissions')}</Badge>
        ) : (
          t('permissionCount', { count: role.permissions.length })
        ),
    },
    {
      key: 'users',
      header: t('table.users'),
      visibleFrom: 'desktop',
      cell: (role) => (
        <span className="inline-flex items-center gap-1.5">
          <Icon name="users" size={16} className="text-fg-subtle" />
          {role.userCount}
        </span>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">{tCommon('actions')}</span>,
      align: 'right',
      mobile: 'actions',
      cell: (role) => {
        if (!canManage) {
          return null;
        }
        const deletable = !role.isSystem && role.userCount === 0;
        return (
          <div className="flex justify-end gap-1">
            <Button
              size="sm"
              variant="ghost"
              iconOnly
              aria-label={`${tCommon('edit')}: ${role.name}`}
              title={tCommon('edit')}
              onClick={() => openEditor(role)}
            >
              <Icon name="pencil" size={16} />
            </Button>
            <ConfirmButton
              size="sm"
              variant="ghost"
              iconOnly
              aria-label={`${tCommon('delete')}: ${role.name}`}
              className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-500/10"
              disabled={!deletable || pendingIds.includes(role.id)}
              title={
                deletable
                  ? tCommon('delete')
                  : role.isSystem
                    ? t('cannotDelete.system')
                    : t('cannotDelete.inUse')
              }
              confirmTitle={t('deleteTitle', { name: role.name })}
              confirmDescription={t('deleteDescription')}
              confirmLabel={tCommon('delete')}
              onConfirm={() => dispatch(deleteRequested(role.id))}
            >
              <Icon name="trash" size={16} />
            </ConfirmButton>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <DataTable
        caption={t('table.caption')}
        columns={columns}
        rows={rows}
        getRowKey={(role) => role.id}
        loading={loading}
        emptyIcon={search ? 'search' : 'shield'}
        emptyMessage={search ? tCommon('noResults') : t('table.empty')}
        emptyDescription={search ? tCommon('noResultsHint') : undefined}
        emptyAction={search ? undefined : addButton}
        toolbar={
          <>
            <SearchInput
              aria-label={tCommon('search')}
              placeholder={t('searchPlaceholder')}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full tablet:max-w-xs tablet:flex-1"
            />
            <div className="tablet:ml-auto">{addButton}</div>
          </>
        }
      />
      <Modal
        open={isEditorOpen}
        size="lg"
        title={editing ? t('editTitle', { name: editing.name }) : t('add')}
        description={t('form.subtitle')}
        closeLabel={tCommon('close')}
        onClose={() => setEditing(undefined)}
      >
        {editing !== undefined && (
          <RoleForm role={editing} onCancel={() => setEditing(undefined)} />
        )}
      </Modal>
    </div>
  );
}
