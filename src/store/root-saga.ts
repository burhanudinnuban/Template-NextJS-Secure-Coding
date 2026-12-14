import { all, spawn } from 'redux-saga/effects';
import type { SagaIterator } from 'redux-saga';
import { featureSagas } from '@/features/registry';

/**
 * Starts every feature saga. `spawn` (instead of `fork`) isolates them: an unexpected
 * error in one feature does not stop the sagas of the other features.
 */
export function* rootSaga(): SagaIterator {
  yield all(featureSagas.map((saga) => spawn(saga)));
}
