import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError, Paginated, PaginationMeta } from '@/lib/http/types';
import { signedOut } from '../auth/slice';
import type { FilesQuery, StoredFile, UploadStatus } from './types';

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
  actionError: ApiError | null;
}

export const initialFilesState: FilesState = {
  items: [],
  meta: null,
  query: { page: 1, limit: 10 },
  loading: false,
  error: null,
  upload: { status: 'idle', progress: 0, fileName: null, error: null },
  pendingIds: [],
  actionError: null,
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
      state.actionError = null;
    },
    downloadFinished(state, action: PayloadAction<string>) {
      removePending(state, action.payload);
    },
    deleteRequested(state, action: PayloadAction<string>) {
      state.pendingIds.push(action.payload);
      state.actionError = null;
    },
    deleteSucceeded(state, action: PayloadAction<string>) {
      removePending(state, action.payload);
    },
    actionFailed(state, action: PayloadAction<{ id: string; error: ApiError }>) {
      removePending(state, action.payload.id);
      state.actionError = action.payload.error;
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
