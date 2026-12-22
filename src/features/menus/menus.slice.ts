import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError } from '@/lib/api';
import type { RoleSummary } from '../auth/auth.types';
import { signedOut } from '../auth/auth.slice';
import type { PermissionGroup } from '../roles/roles.types';
import type { CreateMenuPayload, Menu, UpdateMenuPayload } from './menus.types';
import type { RootState } from '@/store';

export interface MenusState {
  items: Menu[];
  loading: boolean;
  error: ApiError | null;
  /** Choices for the editor: roles (who sees a menu) and permissions (required permission). */
  roleOptions: RoleSummary[];
  permissionGroups: PermissionGroup[];
  save: { submitting: boolean; error: ApiError | null; savedId: string | null };
  pendingIds: string[];
}

export const initialMenusState: MenusState = {
  items: [],
  loading: false,
  error: null,
  roleOptions: [],
  permissionGroups: [],
  save: { submitting: false, error: null, savedId: null },
  pendingIds: [],
};

export type SaveMenuCommand =
  { id: null; payload: CreateMenuPayload } | { id: string; payload: UpdateMenuPayload };

const menusSlice = createSlice({
  name: 'menus',
  initialState: initialMenusState,
  reducers: {
    menusRequested(state) {
      state.loading = true;
      state.error = null;
    },
    menusLoaded(state, action: PayloadAction<Menu[]>) {
      state.items = action.payload;
      state.loading = false;
    },
    menusFailed(state, action: PayloadAction<ApiError>) {
      state.loading = false;
      state.error = action.payload;
    },
    editorOptionsLoaded(
      state,
      action: PayloadAction<{ roleOptions: RoleSummary[]; permissionGroups: PermissionGroup[] }>,
    ) {
      state.roleOptions = action.payload.roleOptions;
      state.permissionGroups = action.payload.permissionGroups;
    },

    saveReset(state) {
      state.save = initialMenusState.save;
    },
    saveRequested(state, _action: PayloadAction<SaveMenuCommand>) {
      state.save = { submitting: true, error: null, savedId: null };
    },
    saveSucceeded(state, action: PayloadAction<Menu>) {
      state.save = { submitting: false, error: null, savedId: action.payload.id };
    },
    saveFailed(state, action: PayloadAction<ApiError>) {
      state.save = { submitting: false, error: action.payload, savedId: null };
    },

    deleteRequested(state, action: PayloadAction<string>) {
      state.pendingIds.push(action.payload);
    },
    deleteSucceeded(state, action: PayloadAction<string>) {
      state.pendingIds = state.pendingIds.filter((id) => id !== action.payload);
      state.items = state.items.filter((menu) => menu.id !== action.payload);
    },
    /** The error itself is shown as a toast by the saga. */
    deleteFailed(state, action: PayloadAction<string>) {
      state.pendingIds = state.pendingIds.filter((id) => id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initialMenusState);
  },
});

export const {
  menusRequested,
  menusLoaded,
  menusFailed,
  editorOptionsLoaded,
  saveReset,
  saveRequested,
  saveSucceeded,
  saveFailed,
  deleteRequested,
  deleteSucceeded,
  deleteFailed,
} = menusSlice.actions;

export const menusReducer = menusSlice.reducer;

// ---------- Selectors ----------

export const selectMenusState = (state: RootState) => state.menus;
export const selectMenuSaveState = (state: RootState) => state.menus.save;
