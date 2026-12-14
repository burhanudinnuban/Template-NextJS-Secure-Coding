import axios from 'axios';
import type { ApiError, ApiErrorBody, FieldError } from './types';

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    value.success === false &&
    'error' in value &&
    typeof value.error === 'object' &&
    value.error !== null
  );
}

function toFieldErrors(details: unknown): FieldError[] {
  if (!Array.isArray(details)) {
    return [];
  }
  return details.filter(
    (item): item is FieldError =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as FieldError).field === 'string' &&
      Array.isArray((item as FieldError).messages),
  );
}

/** Converts anything thrown by the HTTP client into a predictable, serializable `ApiError`. */
export function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data;
    if (error.response && isApiErrorBody(body)) {
      return {
        code: body.error.code,
        message: body.error.message,
        status: error.response.status,
        requestId: body.requestId,
        fieldErrors: toFieldErrors(body.error.details),
      };
    }
    if (!error.response) {
      return {
        code: error.code === 'ECONNABORTED' ? 'TIMEOUT' : 'NETWORK_ERROR',
        message: '',
        status: null,
        requestId: null,
        fieldErrors: [],
      };
    }
    return {
      code: 'HTTP_ERROR',
      message: '',
      status: error.response.status,
      requestId: null,
      fieldErrors: [],
    };
  }
  return { code: 'UNKNOWN_ERROR', message: '', status: null, requestId: null, fieldErrors: [] };
}
