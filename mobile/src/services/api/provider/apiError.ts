import { isAxiosError } from 'axios';

export type ApiErrorKind =
  | 'HTTP_ERROR'
  | 'NETWORK_ERROR'
  | 'TIMEOUT_ERROR'
  | 'CANCELLED'
  | 'UNKNOWN_ERROR';

export interface NormalizedApiError {
  name: 'ApiError';
  message: string;
  statusCode: number | null;
  code: string | null;
  kind: ApiErrorKind;
  isNetworkError: boolean;
  isUnauthorized: boolean;
  details?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function extractBackendMessage(payload: unknown): string | null {
  if (!isRecord(payload)) {
    return null;
  }
  if (typeof payload.message === 'string' && payload.message.trim().length > 0) {
    return payload.message;
  }
  if (typeof payload.error === 'string' && payload.error.trim().length > 0) {
    return payload.error;
  }
  return null;
}

function extractBackendCode(payload: unknown): string | null {
  if (!isRecord(payload)) {
    return null;
  }
  if (typeof payload.code === 'string' && payload.code.trim().length > 0) {
    return payload.code;
  }
  return null;
}

export function isNormalizedApiError(
  error: unknown,
): error is NormalizedApiError {
  return (
    isRecord(error) &&
    error.name === 'ApiError' &&
    typeof error.message === 'string' &&
    'statusCode' in error &&
    'kind' in error
  );
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (isNormalizedApiError(error)) {
    return error;
  }

  if (isAxiosError(error)) {
    const statusCode = error.response?.status ?? null;
    const responseData: unknown = error.response?.data;
    const backendCode = extractBackendCode(responseData);
    const backendMessage = extractBackendMessage(responseData);

    if (error.code === 'ERR_CANCELED') {
      return {
        name: 'ApiError',
        message: 'Request was cancelled.',
        statusCode,
        code: backendCode ?? error.code ?? null,
        kind: 'CANCELLED',
        isNetworkError: false,
        isUnauthorized: false,
        details: responseData,
      };
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return {
        name: 'ApiError',
        message:
          backendMessage ?? 'Request timed out. Please check your connection.',
        statusCode,
        code: backendCode ?? error.code ?? null,
        kind: 'TIMEOUT_ERROR',
        isNetworkError: true,
        isUnauthorized: false,
        details: responseData,
      };
    }

    if (!error.response) {
      return {
        name: 'ApiError',
        message:
          'Unable to connect to the server. Please verify your network connection.',
        statusCode: null,
        code: error.code ?? 'NETWORK_ERROR',
        kind: 'NETWORK_ERROR',
        isNetworkError: true,
        isUnauthorized: false,
      };
    }

    return {
      name: 'ApiError',
      message:
        backendMessage ?? error.message ?? 'An unexpected server error occurred.',
      statusCode,
      code: backendCode ?? error.code ?? null,
      kind: 'HTTP_ERROR',
      isNetworkError: false,
      isUnauthorized: statusCode === 401,
      details: responseData,
    };
  }

  if (error instanceof Error) {
    return {
      name: 'ApiError',
      message: error.message || 'An unexpected error occurred.',
      statusCode: null,
      code: null,
      kind: 'UNKNOWN_ERROR',
      isNetworkError: false,
      isUnauthorized: false,
    };
  }

  return {
    name: 'ApiError',
    message: 'An unexpected error occurred.',
    statusCode: null,
    code: null,
    kind: 'UNKNOWN_ERROR',
    isNetworkError: false,
    isUnauthorized: false,
  };
}
