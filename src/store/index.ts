import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import { uploadRequested } from '@/features/files/files.slice';
import { rootReducer } from './root-reducer';
import { rootSaga } from './root-saga';
import { sanitizeAction, sanitizeState } from './sanitize';

/** Actions that intentionally carry non-serializable payloads (File objects). Never stored in state. */
const NON_SERIALIZABLE_ACTIONS = [uploadRequested.type];

/**
 * Creates a store per browser tab (never a module-level singleton, so state can never be
 * shared between users during server rendering).
 */
export function makeStore() {
  const sagaMiddleware = createSagaMiddleware({
    onError: (error) => console.error('Unhandled saga error', error),
  });

  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: false, // side effects live in sagas
        serializableCheck: { ignoredActions: NON_SERIALIZABLE_ACTIONS },
      }).concat(sagaMiddleware),
    // DevTools only in development, with credentials redacted.
    devTools:
      process.env.NODE_ENV === 'development'
        ? { actionSanitizer: sanitizeAction, stateSanitizer: sanitizeState }
        : false,
  });

  sagaMiddleware.run(rootSaga);
  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
export type { RootState } from './root-reducer';
