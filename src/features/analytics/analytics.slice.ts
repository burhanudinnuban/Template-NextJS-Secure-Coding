import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError } from '@/lib/api';
import type { RootState } from '@/store';
import { signedOut } from '../auth/auth.slice';
import type { ApiTrafficReport, TrafficRange } from './analytics.types';

export interface AnalyticsState {
  range: TrafficRange;
  report: ApiTrafficReport | null;
  loading: boolean;
  error: ApiError | null;
}

export const initialAnalyticsState: AnalyticsState = {
  range: '24h',
  report: null,
  loading: false,
  error: null,
};

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState: initialAnalyticsState,
  reducers: {
    /** Loads (or refreshes) the report of the current range. */
    reportRequested(state) {
      state.loading = true;
      state.error = null;
    },
    rangeChanged(state, action: PayloadAction<TrafficRange>) {
      state.range = action.payload;
      state.loading = true;
      state.error = null;
    },
    /** The previous report stays on screen while the next one loads. */
    reportLoaded(state, action: PayloadAction<ApiTrafficReport>) {
      state.report = action.payload;
      state.loading = false;
    },
    reportFailed(state, action: PayloadAction<ApiError>) {
      state.loading = false;
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initialAnalyticsState);
  },
});

export const { reportRequested, rangeChanged, reportLoaded, reportFailed } = analyticsSlice.actions;

export const analyticsReducer = analyticsSlice.reducer;

export const selectAnalyticsState = (state: RootState) => state.analytics;
export const selectTrafficRange = (state: RootState) => state.analytics.range;
