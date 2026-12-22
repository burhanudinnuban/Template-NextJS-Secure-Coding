'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Badge, Button, Icon, isIconName } from '@/components/atoms';
import { Alert, Tabs } from '@/components/molecules';
import { ConfirmButton, DataTable, type DataTableColumn, Modal } from '@/components/organisms';
import { PERMISSIONS } from '@/config/permissions';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useHasPermission } from '../auth/auth.permissions';
import { RoleBadges } from '../auth/RoleBadges';
import { pickLabel } from '../navigation/menu-items';
import { MenuForm } from './MenuForm';
import { orderMenus } from './menu-order';
import {
  deleteRequested,
  menusRequested,
  saveReset,
  selectMenuSaveState,
  selectMenusState,
} from './menus.slice';
import { MENU_AREAS, type Menu, type MenuArea } from './menus.types';

interface Row {
  menu: Menu;
  depth: 0 | 1;
}
type Editing = { menu: Menu | null; area: MenuArea } | undefined;

/** Menu administration: one tab per area (public website / dashboard). */
export function MenusManager() {
  const t = useTranslations('menus');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const canManage = useHasPermission(PERMISSIONS.menus.manage);
  const { items, loading, error, pendingIds } = useAppSelector(selectMenusState);
  const { savedId } = useAppSelector(selectMenuSaveState);
  const [area, setArea] = useState<MenuArea>('dashboard');
  const [editing, setEditing] = useState<Editing>(undefined);

  useEffect(() => {
    dispatch(menusRequested());
  }, [dispatch]);

  const openEditor = (menu: Menu | null, menuArea: MenuArea) => {
    dispatch(saveReset());
    setEditing({ menu, area: menuArea });
  };
  const isEditorOpen = editing !== undefined && savedId === null;

  const addButton = canManage ? (
    <Button onClick={() => openEditor(null, area)} className="max-tablet:w-full">
      <Icon name="plus" size={18} />
      {t('add')}
    </Button>
  ) : null;

  const columns: DataTableColumn<Row>[] = [
    {
      key: 'menu',
      header: t('table.menu'),
      cell: ({ menu, depth }) => (
        <div
          className={
            depth === 1 ? 'flex items-center gap-3 tablet:pl-8' : 'flex items-center gap-3'
          }
        >
          {depth === 1 && (
            <Icon name="chevron-right" size={14} className="hidden text-fg-subtle tablet:block" />
          )}
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-hover text-fg-muted">
            {isIconName(menu.icon) ? (
              <Icon name={menu.icon} size={18} />
            ) : (
              <Icon name="link" size={18} />
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-fg">
              {pickLabel(menu.labels, locale, menu.code)}
            </p>
            <p className="truncate text-xs text-fg-muted">
              <code>{menu.code}</code>
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'path',
      header: t('table.path'),
      visibleFrom: 'desktop',
      cell: ({ menu }) =>
        menu.path ? (
          <code className="text-xs break-all text-fg-soft">{menu.path}</code>
        ) : (
          <span className="text-fg-subtle">{t('group')}</span>
        ),
    },
    {
      key: 'visibility',
      header: t('table.visibility'),
      cell: ({ menu }) => (
        <div className="flex flex-wrap items-center gap-1">
          {menu.area === 'public' ? (
            <Badge tone="success">{t('visibility.public')}</Badge>
          ) : menu.visibleToAll ? (
            <Badge tone="success">{t('visibility.everyone')}</Badge>
          ) : (
            <RoleBadges roles={menu.roles} emptyLabel={t('visibility.nobody')} />
          )}
          {menu.requiredPermission && (
            <Badge tone="warning" title={t('visibility.permissionHint')}>
              <Icon name="key" size={12} />
              {menu.requiredPermission}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: t('table.status'),
      cell: ({ menu }) => (
        <div className="flex flex-wrap gap-1">
          <Badge tone={menu.isActive ? 'success' : 'neutral'} dot>
            {menu.isActive ? t('status.active') : t('status.inactive')}
          </Badge>
          {menu.isSystem && <Badge tone="info">{t('status.system')}</Badge>}
        </div>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">{tCommon('actions')}</span>,
      align: 'right',
      mobile: 'actions',
      cell: ({ menu }) => {
        if (!canManage) {
          return null;
        }
        const label = pickLabel(menu.labels, locale, menu.code);
        const hasChildren = items.some((item) => item.parentId === menu.id);
        const deletable = !menu.isSystem && !hasChildren;
        return (
          <div className="flex justify-end gap-1">
            <Button
              size="sm"
              variant="ghost"
              iconOnly
              aria-label={`${tCommon('edit')}: ${label}`}
              title={tCommon('edit')}
              onClick={() => openEditor(menu, menu.area)}
            >
              <Icon name="pencil" size={16} />
            </Button>
            <ConfirmButton
              size="sm"
              variant="ghost"
              iconOnly
              aria-label={`${tCommon('delete')}: ${label}`}
              className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-500/10"
              disabled={!deletable || pendingIds.includes(menu.id)}
              title={
                deletable
                  ? tCommon('delete')
                  : menu.isSystem
                    ? t('cannotDelete.system')
                    : t('cannotDelete.children')
              }
              confirmTitle={t('deleteTitle', { name: label })}
              confirmDescription={t('deleteDescription')}
              confirmLabel={tCommon('delete')}
              onConfirm={() => dispatch(deleteRequested(menu.id))}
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
      <Tabs
        ariaLabel={t('title')}
        value={area}
        onChange={setArea}
        items={MENU_AREAS.map((value) => ({
          value,
          label: t(`areas.${value}.title`),
          count: items.filter((item) => item.area === value).length,
        }))}
      >
        <DataTable
          caption={t(`areas.${area}.title`)}
          columns={columns}
          rows={orderMenus(items, area)}
          getRowKey={({ menu }) => menu.id}
          loading={loading}
          emptyIcon="menu"
          emptyMessage={t('table.empty')}
          emptyAction={addButton}
          toolbar={
            <>
              <p className="text-sm text-fg-muted tablet:flex-1">
                {t(`areas.${area}.description`)}
              </p>
              {addButton}
            </>
          }
        />
      </Tabs>
      <Modal
        open={isEditorOpen}
        size="lg"
        title={
          editing?.menu
            ? t('editTitle', { name: pickLabel(editing.menu.labels, locale, editing.menu.code) })
            : t('addTitle', { area: editing ? t(`areas.${editing.area}.title`) : '' })
        }
        closeLabel={tCommon('close')}
        onClose={() => setEditing(undefined)}
      >
        {editing !== undefined && (
          <MenuForm
            menu={editing.menu}
            area={editing.area}
            onCancel={() => setEditing(undefined)}
          />
        )}
      </Modal>
    </div>
  );
}
