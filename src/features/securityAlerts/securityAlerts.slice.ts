import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError, Paginated, PaginationMeta } from '@/lib/api';
import type { RootState } from '@/store';
import { signedOut } from '../auth/auth.slice';
import type {
  AlertSeverity,
  AlertStatusFilter,
  AlertUpdatePayload,
  SecurityAlert,
  SecurityAlertSummary,
  SecurityAlertsQuery,
} from './securityAlerts.types';

export interface SecurityAlertsState {
  items: SecurityAlert[];
  meta: PaginationMeta | null;
  query: SecurityAlertsQuery;
  loading: boolean;
  error: ApiError | null;
  summary: SecurityAlertSummary | null;
  /** Acknowledge / resolve dialog. */
  update: { submitting: boolean; error: ApiError | null; savedId: string | null };
}

export const initialSecurityAlertsState: SecurityAlertsState = {
  items: [],
  meta: null,
  query: { page: 1, limit: 20, status: 'active', severity: '' },
  loading: false,
  error: null,
  summary: null,
  update: { submitting: false, error: null, savedId: null },
};

const securityAlertsSlice = createSlice({
  name: 'securityAlerts',
  initialState: initialSecurityAlertsState,
  reducers: {
    listRequested(state) {
      state.loading = true;
      state.error = null;
    },
    listLoaded(state, action: PayloadAction<Paginated<SecurityAlert>>) {
      state.items = action.payload.items;
      state.meta = action.payload.meta;
      state.loading = false;
    },
    listFailed(state, action: PayloadAction<ApiError>) {
      state.loading = false;
      state.error = action.payload;
    },
    statusFilterChanged(state, action: PayloadAction<AlertStatusFilter>) {
      state.query.status = action.payload;
      state.query.page = 1;
    },
    severityFilterChanged(state, action: PayloadAction<'' | AlertSeverity>) {
      state.query.severity = action.payload;
      state.query.page = 1;
    },
    pageChanged(state, action: PayloadAction<number>) {
      state.query.page = action.payload;
    },

    summaryRequested() {},
    summaryLoaded(state, action: PayloadAction<SecurityAlertSummary>) {
      state.summary = action.payload;
    },

    /** The dialog opened: forget the result of the previous attempt. */
    updateReset(state) {
      state.update = initialSecurityAlertsState.update;
    },
    updateRequested(state, _action: PayloadAction<{ id: string; payload: AlertUpdatePayload }>) {
      state.update = { submitting: true, error: null, savedId: null };
    },
    updateSucceeded(state, action: PayloadAction<SecurityAlert>) {
      state.items = state.items.map((item) =>
        item.id === action.payload.id ? action.payload : item,
      );
      state.update = { submitting: false, error: null, savedId: action.payload.id };
    },
    updateFailed(state, action: PayloadAction<ApiError>) {
      state.update = { submitting: false, error: action.payload, savedId: null };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initialSecurityAlertsState);
  },
});

export const {
  listRequested,
  listLoaded,
  listFailed,
  statusFilterChanged,
  severityFilterChanged,
  pageChanged,
  summaryRequested,
  summaryLoaded,
  updateReset,
  updateRequested,
  updateSucceeded,
  updateFailed,
} = securityAlertsSlice.actions;

export const securityAlertsReducer = securityAlertsSlice.reducer;

export const selectSecurityAlertsState = (state: RootState) => state.securityAlerts;
export const selectSecurityAlertsQuery = (state: RootState) => state.securityAlerts.query;
export const selectAlertUpdate = (state: RootState) => state.securityAlerts.update;
