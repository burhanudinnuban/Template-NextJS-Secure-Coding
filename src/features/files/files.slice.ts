import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError, Paginated, PaginationMeta } from '@/lib/api';
import { signedOut } from '../auth/auth.slice';
import type { FilesQuery, StoredFile, UploadStatus } from './files.types';
import type { RootState } from '@/store';

export interface FilesState {
  items: StoredFile[];
  meta: PaginationMeta | null;
  query: FilesQuery;
  loading: boolean;
  error: ApiError | null;
  upload: {
    status: UploadStatus;
    progress: number;
    fileName: string | null;
    error: ApiError | null;
  };
  pendingIds: string[];
}

export const initialFilesState: FilesState = {
  items: [],
  meta: null,
  query: { page: 1, limit: 10 },
  loading: false,
  error: null,
  upload: { status: 'idle', progress: 0, fileName: null, error: null },
  pendingIds: [],
};

const removePending = (state: FilesState, id: string) => {
  state.pendingIds = state.pendingIds.filter((pendingId) => pendingId !== id);
};

const filesSlice = createSlice({
  name: 'files',
  initialState: initialFilesState,
  reducers: {
    listRequested(state) {
      state.loading = true;
      state.error = null;
    },
    listLoaded(state, action: PayloadAction<Paginated<StoredFile>>) {
      state.items = action.payload.items;
      state.meta = action.payload.meta;
      state.loading = false;
    },
    listFailed(state, action: PayloadAction<ApiError>) {
      state.loading = false;
      state.error = action.payload;
    },
    pageChanged(state, action: PayloadAction<number>) {
      state.query.page = action.payload;
    },

    /** The File object travels in the action only; just its name is stored. */
    uploadRequested(state, action: PayloadAction<File>) {
      state.upload = {
        status: 'uploading',
        progress: 0,
        fileName: action.payload.name,
        error: null,
      };
    },
    uploadProgressed(state, action: PayloadAction<number>) {
      state.upload.progress = action.payload;
    },
    uploadSucceeded(state, _action: PayloadAction<StoredFile>) {
      state.upload.status = 'succeeded';
      state.upload.progress = 100;
    },
    uploadFailed(state, action: PayloadAction<ApiError>) {
      state.upload.status = 'failed';
      state.upload.error = action.payload;
    },
    uploadCancelled(state) {
      state.upload = initialFilesState.upload;
    },

    downloadRequested(state, action: PayloadAction<{ id: string; fileName: string }>) {
      state.pendingIds.push(action.payload.id);
    },
    downloadFinished(state, action: PayloadAction<string>) {
      removePending(state, action.payload);
    },
    deleteRequested(state, action: PayloadAction<string>) {
      state.pendingIds.push(action.payload);
    },
    deleteSucceeded(state, action: PayloadAction<string>) {
      removePending(state, action.payload);
    },
    /** The error itself is shown as a toast by the saga. */
    actionFailed(state, action: PayloadAction<string>) {
      removePending(state, action.payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initialFilesState);
  },
});

export const {
  listRequested,
  listLoaded,
  listFailed,
  pageChanged,
  uploadRequested,
  uploadProgressed,
  uploadSucceeded,
  uploadFailed,
  uploadCancelled,
  downloadRequested,
  downloadFinished,
  deleteRequested,
  deleteSucceeded,
  actionFailed,
} = filesSlice.actions;

export const filesReducer = filesSlice.reducer;

// ---------- Selectors ----------

export const selectFilesState = (state: RootState) => state.files;
export const selectFilesQuery = (state: RootState) => state.files.query;
export const selectUploadState = (state: RootState) => state.files.upload;
