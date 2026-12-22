'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button, Icon, ProgressBar } from '@/components/atoms';
import { Alert } from '@/components/molecules';
import { FileDropzone, type FileRejectionReason } from '@/components/organisms';
import { env } from '@/config/env';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { formatBytes } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectUploadState, uploadCancelled, uploadRequested } from './files.slice';

const TYPE_LABELS: Record<string, string> = {
  'image/png': 'PNG',
  'image/jpeg': 'JPG',
  'image/webp': 'WEBP',
  'application/pdf': 'PDF',
};

/** Drop zone + progress. Success is announced with a toast (see files.saga.ts). */
export function FileUploader() {
  const t = useTranslations('files');
  const locale = useLocale();
  const dispatch = useAppDispatch();
  const errorMessage = useErrorMessage();
  const upload = useAppSelector(selectUploadState);
  const [rejection, setRejection] = useState<FileRejectionReason | null>(null);

  const typesLabel = env.allowedUploadTypes.map((type) => TYPE_LABELS[type] ?? type).join(', ');
  const maxSizeLabel = formatBytes(env.maxUploadBytes, locale);
  const uploading = upload.status === 'uploading';

  return (
    <div className="space-y-3">
      <FileDropzone
        accept={env.allowedUploadTypes}
        maxSizeBytes={env.maxUploadBytes}
        disabled={uploading}
        label={t('dropzone.label')}
        hint={t('dropzone.hint', { types: typesLabel, size: maxSizeLabel })}
        onFileAccepted={(file) => {
          setRejection(null);
          dispatch(uploadRequested(file));
        }}
        onFileRejected={(reason) => setRejection(reason)}
      />

      {rejection && (
        <Alert variant="warning">
          {rejection === 'type'
            ? t('rejected.type', { types: typesLabel })
            : t('rejected.size', { size: maxSizeLabel })}
        </Alert>
      )}

      {uploading && (
        <div className="space-y-2 rounded-lg border border-line p-3">
          <div className="flex items-center gap-3">
            <Icon name="file" className="text-accent" />
            <p className="min-w-0 flex-1 truncate text-sm text-fg-soft">
              {t('upload.progress', { name: upload.fileName ?? '', percent: upload.progress })}
            </p>
            <Button size="sm" variant="ghost" onClick={() => dispatch(uploadCancelled())}>
              {t('upload.cancel')}
            </Button>
          </div>
          <ProgressBar value={upload.progress} label={t('upload.progressLabel')} />
        </div>
      )}
      {upload.status === 'failed' && <Alert variant="error">{errorMessage(upload.error)}</Alert>}
    </div>
  );
}
