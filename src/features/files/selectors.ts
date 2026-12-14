import type { RootState } from '@/store';

export const selectFilesState = (state: RootState) => state.files;
export const selectFilesQuery = (state: RootState) => state.files.query;
export const selectUploadState = (state: RootState) => state.files.upload;
