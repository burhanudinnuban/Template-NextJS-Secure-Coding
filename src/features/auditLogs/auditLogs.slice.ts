import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError, Paginated, PaginationMeta } from '@/lib/api';
import type { RootState } from '@/store';
import { signedOut } from '../auth/auth.slice';
import type {
  AuditIntegrityReport,
  AuditLog,
  AuditLogFilters,
  AuditLogsQuery,
} from './auditLogs.types';

export interface AuditLogsState {
  items: AuditLog[];
  meta: PaginationMeta | null;
  query: AuditLogsQuery;
  filters: AuditLogFilters;
  /** Name shown for the actor filter (set from a row of the table). */
  actorLabel: string | null;
  loading: boolean;
  error: ApiError | null;
  exporting: boolean;
  integrity: { checking: boolean; report: AuditIntegrityReport | null; error: ApiError | null };
}

export const emptyAuditFilters: AuditLogFilters = {
  action: '',
  actorId: '',
  targetType: '',
  targetId: '',
  ip: '',
  from: '',
  to: '',
};

export const initialAuditLogsState: AuditLogsState = {
  items: [],
  meta: null,
  query: { page: 1, limit: 20 },
  filters: emptyAuditFilters,
  actorLabel: null,
  loading: false,
  error: null,
  exporting: false,
  integrity: { checking: false, report: null, error: null },
};

const auditLogsSlice = createSlice({
  name: 'auditLogs',
  initialState: initialAuditLogsState,
  reducers: {
    listRequested(state) {
      state.loading = true;
      state.error = null;
    },
    listLoaded(state, action: PayloadAction<Paginated<AuditLog>>) {
      state.items = action.payload.items;
      state.meta = action.payload.meta;
      state.loading = false;
    },
    listFailed(state, action: PayloadAction<ApiError>) {
      state.loading = false;
      state.error = action.payload;
    },
    filtersChanged(state, action: PayloadAction<Partial<AuditLogFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
      state.query.page = 1;
    },
    actorFilterChanged(state, action: PayloadAction<{ id: string; label: string } | null>) {
      state.filters.actorId = action.payload?.id ?? '';
      state.actorLabel = action.payload?.label ?? null;
      state.query.page = 1;
    },
    filtersReset(state) {
      state.filters = emptyAuditFilters;
      state.actorLabel = null;
      state.query.page = 1;
    },
    pageChanged(state, action: PayloadAction<number>) {
      state.query.page = action.payload;
    },

    exportRequested(state) {
      state.exporting = true;
    },
    exportFinished(state) {
      state.exporting = false;
    },

    integrityRequested(state) {
      state.integrity = { checking: true, report: null, error: null };
    },
    integrityLoaded(state, action: PayloadAction<AuditIntegrityReport>) {
      state.integrity = { checking: false, report: action.payload, error: null };
    },
    integrityFailed(state, action: PayloadAction<ApiError>) {
      state.integrity = { checking: false, report: null, error: action.payload };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initialAuditLogsState);
  },
});

export const {
  listRequested,
  listLoaded,
  listFailed,
  filtersChanged,
  actorFilterChanged,
  filtersReset,
  pageChanged,
  exportRequested,
  exportFinished,
  integrityRequested,
  integrityLoaded,
  integrityFailed,
} = auditLogsSlice.actions;

export const auditLogsReducer = auditLogsSlice.reducer;

export const selectAuditLogsState = (state: RootState) => state.auditLogs;
export const selectAuditQuery = (state: RootState) => state.auditLogs.query;
export const selectAuditFilters = (state: RootState) => state.auditLogs.filters;
export const selectAuditIntegrity = (state: RootState) => state.auditLogs.integrity;
