import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError } from '@/lib/api';
import { signedOut } from '../auth/auth.slice';
import type { CreateRolePayload, PermissionGroup, Role, UpdateRolePayload } from './roles.types';
import type { RootState } from '@/store';

export interface RolesState {
  items: Role[];
  loading: boolean;
  error: ApiError | null;
  permissionGroups: PermissionGroup[];
  save: { submitting: boolean; error: ApiError | null; savedId: string | null };
  /** Ids with a delete in progress (to disable their buttons). */
  pendingIds: string[];
}

export const initialRolesState: RolesState = {
  items: [],
  loading: false,
  error: null,
  permissionGroups: [],
  save: { submitting: false, error: null, savedId: null },
  pendingIds: [],
};

export type SaveRoleCommand =
  { id: null; payload: CreateRolePayload } | { id: string; payload: UpdateRolePayload };

const rolesSlice = createSlice({
  name: 'roles',
  initialState: initialRolesState,
  reducers: {
    /** Loads the roles and the permission catalog. */
    rolesRequested(state) {
      state.loading = true;
      state.error = null;
    },
    rolesLoaded(state, action: PayloadAction<Role[]>) {
      state.items = action.payload;
      state.loading = false;
    },
    rolesFailed(state, action: PayloadAction<ApiError>) {
      state.loading = false;
      state.error = action.payload;
    },
    permissionGroupsLoaded(state, action: PayloadAction<PermissionGroup[]>) {
      state.permissionGroups = action.payload;
    },

    /** The editor opened: forget the result of the previous save. */
    saveReset(state) {
      state.save = initialRolesState.save;
    },
    saveRequested(state, _action: PayloadAction<SaveRoleCommand>) {
      state.save = { submitting: true, error: null, savedId: null };
    },
    saveSucceeded(state, action: PayloadAction<Role>) {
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
      state.items = state.items.filter((role) => role.id !== action.payload);
    },
    /** The error itself is shown as a toast by the saga. */
    deleteFailed(state, action: PayloadAction<string>) {
      state.pendingIds = state.pendingIds.filter((id) => id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initialRolesState);
  },
});

export const {
  rolesRequested,
  rolesLoaded,
  rolesFailed,
  permissionGroupsLoaded,
  saveReset,
  saveRequested,
  saveSucceeded,
  saveFailed,
  deleteRequested,
  deleteSucceeded,
  deleteFailed,
} = rolesSlice.actions;

export const rolesReducer = rolesSlice.reducer;

// ---------- Selectors ----------

export const selectRolesState = (state: RootState) => state.roles;
export const selectRoleSaveState = (state: RootState) => state.roles.save;
