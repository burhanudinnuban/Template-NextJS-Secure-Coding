import { END, type EventChannel, eventChannel, type SagaIterator } from 'redux-saga';
import { call, put, race, select, take, takeEvery, takeLatest } from 'redux-saga/effects';
import { type ApiError, type Paginated, toApiError } from '@/lib/api';
import { saveBlob } from '@/lib/utils';
import { showError, showSuccess } from '../toast/toast.slice';
import { filesApi } from './files.api';
import {
  actionFailed,
  deleteRequested,
  deleteSucceeded,
  downloadFinished,
  downloadRequested,
  listFailed,
  listLoaded,
  listRequested,
  pageChanged,
  selectFilesQuery,
  uploadCancelled,
  uploadFailed,
  uploadProgressed,
  uploadRequested,
  uploadSucceeded,
} from './files.slice';
import type { FilesQuery, StoredFile } from './files.types';

export function* loadFiles(): SagaIterator {
  try {
    const query: FilesQuery = yield select(selectFilesQuery);
    const result: Paginated<StoredFile> = yield call(filesApi.list, query);
    yield put(listLoaded(result));
  } catch (error) {
    yield put(listFailed(toApiError(error)));
  }
}

function* reload(): SagaIterator {
  yield put(listRequested());
}

// ---------- Upload with progress (eventChannel) and cancellation (race) ----------

export type UploadEvent =
  | { type: 'progress'; percent: number }
  | { type: 'success'; file: StoredFile }
  | { type: 'failure'; error: ApiError };

/** Turns the callback-based upload into a stream of events the saga can `take`. */
export function createUploadChannel(file: File): EventChannel<UploadEvent> {
  return eventChannel<UploadEvent>((emit) => {
    const controller = new AbortController();
    filesApi
      .upload(file, {
        signal: controller.signal,
        onProgress: (percent) => emit({ type: 'progress', percent }),
      })
      .then((stored) => emit({ type: 'success', file: stored }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          emit({ type: 'failure', error: toApiError(error) });
        }
      })
      .finally(() => emit(END));
    // Called when the channel is closed: aborts the HTTP request if still running.
    return () => controller.abort();
  });
}

function* forwardUploadEvents(channel: EventChannel<UploadEvent>): SagaIterator {
  while (true) {
    // Taking END terminates this saga automatically.
    const event: UploadEvent = yield take(channel);
    if (event.type === 'progress') {
      yield put(uploadProgressed(event.percent));
    } else if (event.type === 'success') {
      yield put(uploadSucceeded(event.file));
      yield put(showSuccess('files.toast.uploaded'));
    } else {
      yield put(uploadFailed(event.error));
    }
  }
}

export function* handleUpload(action: ReturnType<typeof uploadRequested>): SagaIterator {
  const channel: EventChannel<UploadEvent> = yield call(createUploadChannel, action.payload);
  try {
    // Whichever finishes first wins: the upload, or the user pressing "cancel".
    yield race({ done: call(forwardUploadEvents, channel), cancel: take(uploadCancelled.type) });
  } finally {
    channel.close();
  }
}

// ---------- Download & delete ----------

export function* handleDownload(action: ReturnType<typeof downloadRequested>): SagaIterator {
  const { id, fileName } = action.payload;
  try {
    const blob: Blob = yield call(filesApi.download, id);
    yield call(saveBlob, blob, fileName);
    yield put(downloadFinished(id));
  } catch (error) {
    yield put(actionFailed(id));
    yield put(showError(toApiError(error)));
  }
}

export function* handleDelete(action: ReturnType<typeof deleteRequested>): SagaIterator {
  try {
    yield call(filesApi.remove, action.payload);
    yield put(deleteSucceeded(action.payload));
    yield put(showSuccess('files.toast.deleted'));
  } catch (error) {
    yield put(actionFailed(action.payload));
    yield put(showError(toApiError(error)));
  }
}

export function* filesSaga(): SagaIterator {
  yield takeLatest(listRequested.type, loadFiles);
  yield takeLatest(pageChanged.type, reload);
  // takeLatest: starting a new upload cancels the previous one.
  yield takeLatest(uploadRequested.type, handleUpload);
  yield takeEvery(downloadRequested.type, handleDownload);
  yield takeEvery(deleteRequested.type, handleDelete);
  yield takeEvery([uploadSucceeded.type, deleteSucceeded.type], reload);
}
