'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button, ProgressBar, Text } from '@/components/atoms';
import { Alert } from '@/components/molecules';
import { FileDropzone, type FileRejectionReason } from '@/components/organisms';
import { env } from '@/config/env';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { formatBytes } from '@/lib/utils/format';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectUploadState } from '../selectors';
import { uploadCancelled, uploadRequested } from '../slice';

const TYPE_LABELS: Record<string, string> = {
  'image/png': 'PNG',
  'image/jpeg': 'JPG',
  'image/webp': 'WEBP',
  'application/pdf': 'PDF',
};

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
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <Text size="sm" tone="muted">
              {t('upload.progress', { name: upload.fileName ?? '', percent: upload.progress })}
            </Text>
            <Button size="sm" variant="ghost" onClick={() => dispatch(uploadCancelled())}>
              {t('upload.cancel')}
            </Button>
          </div>
          <ProgressBar value={upload.progress} label={t('upload.progressLabel')} />
        </div>
      )}
      {upload.status === 'succeeded' && <Alert variant="success">{t('upload.success')}</Alert>}
      {upload.status === 'failed' && <Alert variant="error">{errorMessage(upload.error)}</Alert>}
    </div>
  );
}
