/**
 * FEATURE REGISTRY — the one place where feature modules plug into the store.
 *
 * Adding a feature = create `src/features/<name>/` and register its reducer + saga here.
 * `npm run generate:feature -- <name>` does both automatically (keep the markers).
 */
import { authReducer } from './auth/slice';
import { authSaga } from './auth/saga';
import { filesReducer } from './files/slice';
import { filesSaga } from './files/saga';
import { usersReducer } from './users/slice';
import { usersSaga } from './users/saga';
// <generator:imports>

export const featureReducers = {
  auth: authReducer,
  users: usersReducer,
  files: filesReducer,
  // <generator:reducers>
};

export const featureSagas = [
  authSaga,
  usersSaga,
  filesSaga,
  // <generator:sagas>
];
