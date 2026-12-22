'use client';

import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Button, Icon, type IconName } from '@/components/atoms';
import { Alert, Pagination } from '@/components/molecules';
import { ConfirmButton, DataTable, type DataTableColumn } from '@/components/organisms';
import { PERMISSIONS } from '@/config/permissions';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { formatBytes } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useHasPermission } from '../auth/auth.permissions';
import {
  deleteRequested,
  downloadRequested,
  listRequested,
  pageChanged,
  selectFilesState,
} from './files.slice';
import type { StoredFile } from './files.types';

const fileIcon = (mimeType: string): IconName => (mimeType.startsWith('image/') ? 'image' : 'file');

export function FilesTable() {
  const t = useTranslations('files');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  // Same permission the backend requires for DELETE /files/:id.
  const canDelete = useHasPermission(PERMISSIONS.files.write);
  const { items, meta, loading, error, pendingIds } = useAppSelector(selectFilesState);

  useEffect(() => {
    dispatch(listRequested());
  }, [dispatch]);

  const columns: DataTableColumn<StoredFile>[] = [
    // File names come from users: React renders them as text, so they cannot inject HTML.
    {
      key: 'name',
      header: t('table.name'),
      cell: (file) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
            <Icon name={fileIcon(file.mimeType)} size={18} />
          </span>
          <span className="min-w-0 font-medium break-all text-fg">{file.originalName}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: t('table.type'),
      visibleFrom: 'desktop',
      cell: (file) => <code className="text-xs text-fg-muted">{file.mimeType}</code>,
    },
    { key: 'size', header: t('table.size'), cell: (file) => formatBytes(file.sizeBytes, locale) },
    {
      key: 'uploadedAt',
      header: t('table.uploadedAt'),
      cell: (file) =>
        format.dateTime(new Date(file.createdAt), { dateStyle: 'medium', timeStyle: 'short' }),
    },
    {
      key: 'actions',
      header: <span className="sr-only">{tCommon('actions')}</span>,
      align: 'right',
      mobile: 'actions',
      cell: (file) => {
        const pending = pendingIds.includes(file.id);
        return (
          <div className="flex justify-end gap-1">
            <Button
              size="sm"
              variant="ghost"
              iconOnly
              aria-label={`${t('actions.download')}: ${file.originalName}`}
              title={t('actions.download')}
              loading={pending}
              onClick={() =>
                dispatch(downloadRequested({ id: file.id, fileName: file.originalName }))
              }
            >
              <Icon name="download" size={16} />
            </Button>
            {canDelete && (
              <ConfirmButton
                size="sm"
                variant="ghost"
                iconOnly
                aria-label={`${tCommon('delete')}: ${file.originalName}`}
                title={tCommon('delete')}
                className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-500/10"
                disabled={pending}
                confirmTitle={t('deleteTitle', { name: file.originalName })}
                confirmDescription={t('deleteDescription')}
                confirmLabel={tCommon('delete')}
                onConfirm={() => dispatch(deleteRequested(file.id))}
              >
                <Icon name="trash" size={16} />
              </ConfirmButton>
            )}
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
        rows={items}
        getRowKey={(file) => file.id}
        loading={loading}
        emptyIcon="folder"
        emptyMessage={t('table.empty')}
        emptyDescription={t('table.emptyHint')}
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
  );
}
