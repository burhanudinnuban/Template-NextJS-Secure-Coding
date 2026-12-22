import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store';

/**
 * Is the API reachable?
 *  - `online`  : normal operation.
 *  - `checking`: a request failed in a suspicious way; `GET /api/status` is being asked.
 *  - `down`    : confirmed unreachable; retried automatically with back-off.
 */
export type ServiceStatus = 'online' | 'checking' | 'down';

export interface ServiceStatusState {
  status: ServiceStatus;
  /** A probe is running while `down` (the "Try now" button shows a spinner). */
  retrying: boolean;
  /** Epoch ms of the next automatic retry (for the countdown), `null` when not scheduled. */
  nextRetryAt: number | null;
  /** The user closed the popup: a small banner stays until the API is back. */
  dismissed: boolean;
  /** `navigator.onLine === false`: the problem is the user's own connection. */
  browserOffline: boolean;
}

export const initialServiceStatusState: ServiceStatusState = {
  status: 'online',
  retrying: false,
  nextRetryAt: null,
  dismissed: false,
  browserOffline: false,
};

const serviceStatusSlice = createSlice({
  name: 'serviceStatus',
  initialState: initialServiceStatusState,
  reducers: {
    /** Command (saga): a request failed with 502/503/504 or without any response. */
    serviceSuspected() {},
    serviceCheckStarted(state) {
      if (state.status === 'online') {
        state.status = 'checking';
      } else {
        state.retrying = true;
      }
    },
    serviceDown(state, action: PayloadAction<{ nextRetryAt: number }>) {
      state.status = 'down';
      state.retrying = false;
      state.nextRetryAt = action.payload.nextRetryAt;
    },
    serviceRestored(state) {
      return { ...initialServiceStatusState, browserOffline: state.browserOffline };
    },
    /** Command (saga): retry now instead of waiting for the countdown. */
    serviceRetryRequested() {},
    serviceNoticeDismissed(state) {
      state.dismissed = true;
    },
    browserConnectivityChanged(state, action: PayloadAction<{ online: boolean }>) {
      state.browserOffline = !action.payload.online;
    },
  },
});

export const {
  serviceSuspected,
  serviceCheckStarted,
  serviceDown,
  serviceRestored,
  serviceRetryRequested,
  serviceNoticeDismissed,
  browserConnectivityChanged,
} = serviceStatusSlice.actions;

export const serviceStatusReducer = serviceStatusSlice.reducer;

// ---------- Selectors ----------

export const selectServiceStatus = (state: RootState) => state.serviceStatus;
