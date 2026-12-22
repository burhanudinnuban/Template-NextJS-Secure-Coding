import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiError } from '@/lib/api';
import type { RootState } from '@/store';

export type ToastTone = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  tone: ToastTone;
  /** Full translation key, e.g. "users.toast.created". */
  messageKey?: string;
  /** For failures: shown with `useErrorMessage()` (already translated by the backend). */
  error?: ApiError;
}

export interface ToastState {
  items: Toast[];
}

const MAX_VISIBLE = 4;

export const initialToastState: ToastState = { items: [] };

/**
 * Short notifications ("User saved", "Delete failed"). Sagas show them after an action:
 *   yield put(showSuccess('users.toast.created'));
 *   yield put(showError(toApiError(error)));
 * Form validation errors are NOT toasts — they stay next to the form fields.
 */
const toastSlice = createSlice({
  name: 'toast',
  initialState: initialToastState,
  reducers: {
    toastShown: {
      reducer(state, action: PayloadAction<Toast>) {
        state.items.push(action.payload);
        state.items = state.items.slice(-MAX_VISIBLE);
      },
      prepare: (toast: Omit<Toast, 'id'>) => ({ payload: { ...toast, id: nanoid() } }),
    },
    toastDismissed(state, action: PayloadAction<string>) {
      state.items = state.items.filter((toast) => toast.id !== action.payload);
    },
  },
});

export const { toastShown, toastDismissed } = toastSlice.actions;

export const toastReducer = toastSlice.reducer;

/** Shortcuts for sagas. */
export const showSuccess = (messageKey: string) => toastShown({ tone: 'success', messageKey });
export const showError = (error: ApiError) => toastShown({ tone: 'error', error });

// ---------- Selectors ----------

export const selectToasts = (state: RootState) => state.toast.items;
