/** Mirrors `FileResponseDto` of the backend. */
export interface StoredFile {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  checksumSha256: string;
  ownerId: string;
  createdAt: string;
}

export interface FilesQuery {
  page: number;
  limit: number;
}

export type UploadStatus = 'idle' | 'uploading' | 'succeeded' | 'failed';
