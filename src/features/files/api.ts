import { http, unwrap, unwrapPaginated } from '@/lib/http/client';
import type { ApiSuccessBody } from '@/lib/http/types';
import type { FilesQuery, StoredFile } from './types';

const filePath = (id: string) => `/files/${encodeURIComponent(id)}`;
const TRANSFER_TIMEOUT_MS = 120_000;

export interface UploadOptions {
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

export const filesApi = {
  list: ({ page, limit }: FilesQuery) =>
    unwrapPaginated(http.get<ApiSuccessBody<StoredFile[]>>('/files', { params: { page, limit } })),

  upload: (file: File, { onProgress, signal }: UploadOptions = {}) => {
    const form = new FormData();
    form.append('file', file);
    // Content-Type (multipart boundary) is set automatically by the browser.
    return unwrap(
      http.post<ApiSuccessBody<StoredFile>>('/files', form, {
        signal,
        timeout: TRANSFER_TIMEOUT_MS,
        onUploadProgress: (event) => {
          if (onProgress && event.total) {
            onProgress(Math.round((event.loaded / event.total) * 100));
          }
        },
      }),
    );
  },

  /** Downloaded through the HTTP client so an expired session is refreshed transparently. */
  download: async (id: string): Promise<Blob> => {
    const response = await http.get<Blob>(`${filePath(id)}/download`, {
      responseType: 'blob',
      timeout: TRANSFER_TIMEOUT_MS,
    });
    return response.data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(filePath(id));
  },
};
