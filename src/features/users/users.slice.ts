import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError, Paginated, PaginationMeta } from '@/lib/api';
import { signedOut } from '../auth/auth.slice';
import type {
  CreateUserPayload,
  RoleSummary,
  UpdateUserPayload,
  User,
  UsersQuery,
} from './users.types';
import type { RootState } from '@/store';

export interface UsersState {
  items: User[];
  meta: PaginationMeta | null;
  query: UsersQuery;
  loading: boolean;
  error: ApiError | null;
  /** Roles the current user may give (never more privileges than they hold). */
  assignableRoles: RoleSummary[];
  create: { submitting: boolean; error: ApiError | null; lastCreatedId: string | null };
  edit: { submitting: boolean; error: ApiError | null; savedId: string | null };
  /** Ids with an update/delete in progress (to disable their buttons). */
  pendingIds: string[];
}

export const initialUsersState: UsersState = {
  items: [],
  meta: null,
  query: { page: 1, limit: 10, search: '', roleId: '' },
  loading: false,
  error: null,
  assignableRoles: [],
  create: { submitting: false, error: null, lastCreatedId: null },
  edit: { submitting: false, error: null, savedId: null },
  pendingIds: [],
};

const removePending = (state: UsersState, id: string) => {
  state.pendingIds = state.pendingIds.filter((pendingId) => pendingId !== id);
};

const replaceUser = (state: UsersState, user: User) => {
  state.items = state.items.map((item) => (item.id === user.id ? user : item));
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
    roleFilterChanged(state, action: PayloadAction<string>) {
      state.query.roleId = action.payload;
      state.query.page = 1;
    },
    pageChanged(state, action: PayloadAction<number>) {
      state.query.page = action.payload;
    },

    assignableRolesRequested() {},
    assignableRolesLoaded(state, action: PayloadAction<RoleSummary[]>) {
      state.assignableRoles = action.payload;
    },

    /** The "add user" dialog opened: forget the result of the previous attempt. */
    createReset(state) {
      state.create = initialUsersState.create;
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

    /** Edit form (name, roles, status) in a modal. */
    editReset(state) {
      state.edit = initialUsersState.edit;
    },
    editRequested(state, _action: PayloadAction<{ id: string; changes: UpdateUserPayload }>) {
      state.edit = { submitting: true, error: null, savedId: null };
    },
    editSucceeded(state, action: PayloadAction<User>) {
      replaceUser(state, action.payload);
      state.edit = { submitting: false, error: null, savedId: action.payload.id };
    },
    editFailed(state, action: PayloadAction<ApiError>) {
      state.edit = { submitting: false, error: action.payload, savedId: null };
    },

    /** Quick actions in the table (activate/deactivate). */
    updateRequested(state, action: PayloadAction<{ id: string; changes: UpdateUserPayload }>) {
      state.pendingIds.push(action.payload.id);
    },
    updateSucceeded(state, action: PayloadAction<User>) {
      replaceUser(state, action.payload);
      removePending(state, action.payload.id);
    },
    deleteRequested(state, action: PayloadAction<string>) {
      state.pendingIds.push(action.payload);
    },
    deleteSucceeded(state, action: PayloadAction<string>) {
      removePending(state, action.payload);
    },
    mfaResetRequested(state, action: PayloadAction<string>) {
      state.pendingIds.push(action.payload);
    },
    mfaResetSucceeded(state, action: PayloadAction<string>) {
      const user = state.items.find((item) => item.id === action.payload);
      if (user) {
        user.mfaEnabled = false;
      }
      removePending(state, action.payload);
    },
    /** The error itself is shown as a toast by the saga. */
    actionFailed(state, action: PayloadAction<string>) {
      removePending(state, action.payload);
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
  roleFilterChanged,
  pageChanged,
  assignableRolesRequested,
  assignableRolesLoaded,
  createReset,
  createRequested,
  createSucceeded,
  createFailed,
  editReset,
  editRequested,
  editSucceeded,
  editFailed,
  updateRequested,
  updateSucceeded,
  deleteRequested,
  deleteSucceeded,
  mfaResetRequested,
  mfaResetSucceeded,
  actionFailed,
} = usersSlice.actions;

export const usersReducer = usersSlice.reducer;

// ---------- Selectors ----------

export const selectUsersState = (state: RootState) => state.users;
export const selectUsersQuery = (state: RootState) => state.users.query;
export const selectCreateUserState = (state: RootState) => state.users.create;
export const selectEditUserState = (state: RootState) => state.users.edit;
export const selectAssignableRoles = (state: RootState) => state.users.assignableRoles;
