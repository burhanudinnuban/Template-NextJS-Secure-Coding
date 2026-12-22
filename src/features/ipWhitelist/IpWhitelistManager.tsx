'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Badge, Button, Icon } from '@/components/atoms';
import { Alert, Pagination, SearchInput } from '@/components/molecules';
import { ConfirmButton, DataTable, type DataTableColumn, Modal } from '@/components/organisms';
import { PERMISSIONS } from '@/config/permissions';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useHasPermission } from '../auth/auth.permissions';
import { CurrentAccessCard } from './CurrentAccessCard';
import { IpWhitelistForm } from './IpWhitelistForm';
import {
  deleteRequested,
  formReset,
  listRequested,
  pageChanged,
  searchChanged,
  selectIpWhitelistForm,
  selectIpWhitelistState,
  toggleRequested,
} from './ipWhitelist.slice';
import type { IpWhitelistEntry } from './ipWhitelist.types';

function statusOf(entry: IpWhitelistEntry): 'active' | 'inactive' | 'expired' {
  if (!entry.isActive) {
    return 'inactive';
  }
  return entry.expired ? 'expired' : 'active';
}

const STATUS_TONE = { active: 'success', inactive: 'neutral', expired: 'warning' } as const;

/**
 * IP allow-list administration: the caller's own access, then the database entries that are
 * allowed in addition to the master list (.env). DataTable shows cards on mobile.
 */
export function IpWhitelistManager() {
  const t = useTranslations('ipWhitelist');
  const tCommon = useTranslations('common');
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const { items, meta, query, loading, error, pendingIds } = useAppSelector(selectIpWhitelistState);
  const { savedId } = useAppSelector(selectIpWhitelistForm);
  const canManage = useHasPermission(PERMISSIONS.ipWhitelist.manage);
  /** undefined = closed, null = create, entry = edit. */
  const [editing, setEditing] = useState<IpWhitelistEntry | null | undefined>(undefined);

  useEffect(() => {
    dispatch(listRequested());
  }, [dispatch]);

  const openForm = (entry: IpWhitelistEntry | null) => {
    dispatch(formReset());
    setEditing(entry);
  };
  const closeForm = () => setEditing(undefined);

  const addButton = canManage ? (
    <Button onClick={() => openForm(null)} className="max-tablet:w-full">
      <Icon name="plus" size={18} />
      {t('actions.add')}
    </Button>
  ) : null;

  const columns: DataTableColumn<IpWhitelistEntry>[] = [
    {
      key: 'address',
      header: t('table.address'),
      cell: (entry) => <span className="font-mono text-sm text-fg">{entry.cidr}</span>,
    },
    {
      key: 'label',
      header: t('table.label'),
      cell: (entry) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-fg">{entry.label}</p>
          {entry.description && (
            <p className="truncate text-xs text-fg-muted">{entry.description}</p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: t('table.status'),
      cell: (entry) => {
        const status = statusOf(entry);
        return (
          <Badge tone={STATUS_TONE[status]} dot>
            {t(`status.${status}`)}
          </Badge>
        );
      },
    },
    {
      key: 'expiresAt',
      header: t('table.expiresAt'),
      visibleFrom: 'desktop',
      cell: (entry) =>
        entry.expiresAt
          ? format.dateTime(new Date(entry.expiresAt), { dateStyle: 'medium', timeStyle: 'short' })
          : t('table.noExpiry'),
    },
    {
      key: 'actions',
      header: <span className="sr-only">{tCommon('actions')}</span>,
      align: 'right',
      mobile: 'actions',
      cell: (entry) => {
        if (!canManage) {
          return null;
        }
        const pending = pendingIds.includes(entry.id);
        const toggleLabel = entry.isActive ? t('actions.deactivate') : t('actions.activate');
        return (
          <div className="flex justify-end gap-1">
            <Button
              size="sm"
              variant="ghost"
              iconOnly
              aria-label={`${tCommon('edit')}: ${entry.cidr}`}
              title={tCommon('edit')}
              disabled={pending}
              onClick={() => openForm(entry)}
            >
              <Icon name="pencil" size={16} />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              iconOnly
              aria-label={`${toggleLabel}: ${entry.cidr}`}
              title={toggleLabel}
              loading={pending}
              onClick={() => dispatch(toggleRequested({ id: entry.id, isActive: !entry.isActive }))}
            >
              <Icon name="power" size={16} />
            </Button>
            <ConfirmButton
              size="sm"
              variant="ghost"
              iconOnly
              aria-label={`${tCommon('delete')}: ${entry.cidr}`}
              title={tCommon('delete')}
              className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-500/10"
              disabled={pending}
              confirmTitle={t('deleteTitle', { address: entry.cidr })}
              confirmDescription={t('deleteDescription')}
              confirmLabel={tCommon('delete')}
              onConfirm={() => dispatch(deleteRequested(entry.id))}
            >
              <Icon name="trash" size={16} />
            </ConfirmButton>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <CurrentAccessCard />
      <div className="space-y-4">
        {error && <Alert variant="error">{errorMessage(error)}</Alert>}
        <DataTable
          caption={t('table.caption')}
          columns={columns}
          rows={items}
          getRowKey={(entry) => entry.id}
          loading={loading}
          emptyIcon={query.search ? 'search' : 'globe'}
          emptyMessage={query.search ? tCommon('noResults') : t('table.empty')}
          emptyDescription={query.search ? tCommon('noResultsHint') : t('table.emptyHint')}
          emptyAction={query.search ? undefined : addButton}
          toolbar={
            <>
              <SearchInput
                aria-label={tCommon('search')}
                placeholder={t('searchPlaceholder')}
                maxLength={100}
                value={query.search}
                onChange={(event) => dispatch(searchChanged(event.target.value))}
                className="w-full tablet:max-w-xs tablet:flex-1"
              />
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
      </div>

      <Modal
        open={editing !== undefined && savedId === null}
        size="lg"
        title={editing ? t('form.editTitle', { address: editing.cidr }) : t('form.createTitle')}
        description={t('form.subtitle')}
        closeLabel={tCommon('close')}
        onClose={closeForm}
      >
        {editing !== undefined && <IpWhitelistForm entry={editing} onCancel={closeForm} />}
      </Modal>
    </div>
  );
}
