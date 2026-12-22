import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { signedOut } from '../auth/auth.slice';
import type { MenuNode, NavigationStatus } from './navigation.types';
import type { RootState } from '@/store';

export interface NavigationState {
  items: MenuNode[];
  status: NavigationStatus;
}

export const initialNavigationState: NavigationState = { items: [], status: 'idle' };

const navigationSlice = createSlice({
  name: 'navigation',
  initialState: initialNavigationState,
  reducers: {
    navigationRequested(state) {
      // Keep showing the current menu while it is being refreshed.
      if (state.status !== 'loaded') {
        state.status = 'loading';
      }
    },
    navigationLoaded(state, action: PayloadAction<MenuNode[]>) {
      state.items = action.payload;
      state.status = 'loaded';
    },
    navigationFailed(state) {
      state.status = 'failed';
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initialNavigationState);
  },
});

export const { navigationRequested, navigationLoaded, navigationFailed } = navigationSlice.actions;
export const navigationReducer = navigationSlice.reducer;

// ---------- Selectors ----------

export const selectNavigation = (state: RootState) => state.navigation;
