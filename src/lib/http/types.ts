/** Mirrors the backend's standard response envelope. */

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessBody<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
  requestId: string | null;
}

export interface FieldError {
  field: string;
  messages: string[];
}

export interface ApiErrorBody {
  success: false;
  error: { code: string; message: string; details?: unknown };
  requestId: string | null;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

/**
 * Serializable error stored in Redux state and shown in the UI.
 * `message` is already translated by the backend; it is empty for client-side
 * errors (network, timeout), which are translated with `useErrorMessage()`.
 */
export interface ApiError {
  code: string;
  message: string;
  status: number | null;
  requestId: string | null;
  fieldErrors: FieldError[];
}
