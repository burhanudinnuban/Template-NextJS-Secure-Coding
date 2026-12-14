import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError, Paginated, PaginationMeta } from '@/lib/http/types';
import { signedOut } from '../auth/slice';
import type { CreateUserPayload, UpdateUserPayload, User, UsersQuery } from './types';

export interface UsersState {
  items: User[];
  meta: PaginationMeta | null;
  query: UsersQuery;
  loading: boolean;
  error: ApiError | null;
  create: { submitting: boolean; error: ApiError | null; lastCreatedId: string | null };
  /** Ids with an update/delete in progress (to disable their buttons). */
  pendingIds: string[];
  actionError: ApiError | null;
}

export const initialUsersState: UsersState = {
  items: [],
  meta: null,
  query: { page: 1, limit: 10, search: '' },
  loading: false,
  error: null,
  create: { submitting: false, error: null, lastCreatedId: null },
  pendingIds: [],
  actionError: null,
};

const removePending = (state: UsersState, id: string) => {
  state.pendingIds = state.pendingIds.filter((pendingId) => pendingId !== id);
};

const usersSlice = createSlice({
  name: 'users',
  initialState: initialUsersState,
  reducers: {
    listRequested(state) {
      state.loading = true;
      state.error = null;
    },
    listLoaded(state, action: PayloadAction<Paginated<User>>) {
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

    createRequested(state, _action: PayloadAction<CreateUserPayload>) {
      state.create = { submitting: true, error: null, lastCreatedId: null };
    },
    createSucceeded(state, action: PayloadAction<User>) {
      state.create = { submitting: false, error: null, lastCreatedId: action.payload.id };
    },
    createFailed(state, action: PayloadAction<ApiError>) {
      state.create = { submitting: false, error: action.payload, lastCreatedId: null };
    },

    updateRequested(state, action: PayloadAction<{ id: string; changes: UpdateUserPayload }>) {
      state.pendingIds.push(action.payload.id);
      state.actionError = null;
    },
    updateSucceeded(state, action: PayloadAction<User>) {
      state.items = state.items.map((user) =>
        user.id === action.payload.id ? action.payload : user,
      );
      removePending(state, action.payload.id);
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
    // Never keep another user's data in memory after sign-out.
    builder.addCase(signedOut, () => initialUsersState);
  },
});

export const {
  listRequested,
  listLoaded,
  listFailed,
  searchChanged,
  pageChanged,
  createRequested,
  createSucceeded,
  createFailed,
  updateRequested,
  updateSucceeded,
  deleteRequested,
  deleteSucceeded,
  actionFailed,
} = usersSlice.actions;

export const usersReducer = usersSlice.reducer;
