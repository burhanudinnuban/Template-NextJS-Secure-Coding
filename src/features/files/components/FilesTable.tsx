'use client';

import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Button } from '@/components/atoms';
import { Alert, ConfirmButton, Pagination } from '@/components/molecules';
import { DataTable, type DataTableColumn } from '@/components/organisms';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { formatBytes } from '@/lib/utils/format';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectFilesState } from '../selectors';
import { deleteRequested, downloadRequested, listRequested, pageChanged } from '../slice';
import type { StoredFile } from '../types';

export function FilesTable() {
  const t = useTranslations('files');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const format = useFormatter();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const { items, meta, loading, error, pendingIds, actionError } = useAppSelector(selectFilesState);

  useEffect(() => {
    dispatch(listRequested());
  }, [dispatch]);

  const columns: DataTableColumn<StoredFile>[] = [
    // File names come from users: React renders them as text, so they cannot inject HTML.
    {
      key: 'name',
      header: t('table.name'),
      cell: (file) => <span className="break-all">{file.originalName}</span>,
    },
    { key: 'type', header: t('table.type'), cell: (file) => file.mimeType },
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
      className: 'text-right',
      cell: (file) => {
        const pending = pendingIds.includes(file.id);
        return (
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="secondary"
              loading={pending}
              onClick={() =>
                dispatch(downloadRequested({ id: file.id, fileName: file.originalName }))
              }
            >
              {t('actions.download')}
            </Button>
            <ConfirmButton
              size="sm"
              disabled={pending}
              confirmLabel={tCommon('confirm')}
              onConfirm={() => dispatch(deleteRequested(file.id))}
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
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      {actionError && <Alert variant="error">{errorMessage(actionError)}</Alert>}
      <DataTable
        caption={t('table.caption')}
        columns={columns}
        rows={items}
        getRowKey={(file) => file.id}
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
