import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError, Paginated, PaginationMeta } from '@/lib/api';
import type { RootState } from '@/store';
import { signedOut } from '../auth/auth.slice';
import type {
  CurrentIpAccess,
  IpWhitelistEntry,
  IpWhitelistPayload,
  IpWhitelistQuery,
} from './ipWhitelist.types';

export interface IpWhitelistState {
  items: IpWhitelistEntry[];
  meta: PaginationMeta | null;
  query: IpWhitelistQuery;
  loading: boolean;
  error: ApiError | null;
  /** The administrator's own IP and how it is allowed. */
  current: CurrentIpAccess | null;
  /** Create/edit dialog. */
  form: { submitting: boolean; error: ApiError | null; savedId: string | null };
  /** Ids with a toggle/delete in progress (to disable their buttons). */
  pendingIds: string[];
}

export const initialIpWhitelistState: IpWhitelistState = {
  items: [],
  meta: null,
  query: { page: 1, limit: 10, search: '' },
  loading: false,
  error: null,
  current: null,
  form: { submitting: false, error: null, savedId: null },
  pendingIds: [],
};

const removePending = (state: IpWhitelistState, id: string) => {
  state.pendingIds = state.pendingIds.filter((pendingId) => pendingId !== id);
};

const replaceEntry = (state: IpWhitelistState, entry: IpWhitelistEntry) => {
  state.items = state.items.map((item) => (item.id === entry.id ? entry : item));
};

const ipWhitelistSlice = createSlice({
  name: 'ipWhitelist',
  initialState: initialIpWhitelistState,
  reducers: {
    listRequested(state) {
      state.loading = true;
      state.error = null;
    },
    listLoaded(state, action: PayloadAction<Paginated<IpWhitelistEntry>>) {
      state.items = action.payload.items;
      state.meta = action.payload.meta;
      state.loading = false;
    },
    listFailed(state, action: PayloadAction<ApiError>) {
      state.loading = false;
      state.error = action.payload;
    },
    searchChanged(state, action: PayloadAction<string>) {
      state.query.search = action.payload;
      state.query.page = 1;
    },
    pageChanged(state, action: PayloadAction<number>) {
      state.query.page = action.payload;
    },

    currentRequested() {},
    currentLoaded(state, action: PayloadAction<CurrentIpAccess | null>) {
      state.current = action.payload;
    },

    /** The dialog opened: forget the result of the previous attempt. */
    formReset(state) {
      state.form = initialIpWhitelistState.form;
    },
    /** `id` = edit, no id = create. */
    saveRequested(state, _action: PayloadAction<{ id?: string; payload: IpWhitelistPayload }>) {
      state.form = { submitting: true, error: null, savedId: null };
    },
    saveSucceeded(state, action: PayloadAction<IpWhitelistEntry>) {
      replaceEntry(state, action.payload);
      state.form = { submitting: false, error: null, savedId: action.payload.id };
    },
    saveFailed(state, action: PayloadAction<ApiError>) {
      state.form = { submitting: false, error: action.payload, savedId: null };
    },

    /** Quick actions in the table. */
    toggleRequested(state, action: PayloadAction<{ id: string; isActive: boolean }>) {
      state.pendingIds.push(action.payload.id);
    },
    toggleSucceeded(state, action: PayloadAction<IpWhitelistEntry>) {
      replaceEntry(state, action.payload);
      removePending(state, action.payload.id);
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
    builder.addCase(signedOut, () => initialIpWhitelistState);
  },
});

export const {
  listRequested,
  listLoaded,
  listFailed,
  searchChanged,
  pageChanged,
  currentRequested,
  currentLoaded,
  formReset,
  saveRequested,
  saveSucceeded,
  saveFailed,
  toggleRequested,
  toggleSucceeded,
  deleteRequested,
  deleteSucceeded,
  actionFailed,
} = ipWhitelistSlice.actions;

export const ipWhitelistReducer = ipWhitelistSlice.reducer;

// ---------- Selectors ----------
export const selectIpWhitelistState = (state: RootState) => state.ipWhitelist;
export const selectIpWhitelistQuery = (state: RootState) => state.ipWhitelist.query;
export const selectIpWhitelistForm = (state: RootState) => state.ipWhitelist.form;
export const selectCurrentIpAccess = (state: RootState) => state.ipWhitelist.current;
