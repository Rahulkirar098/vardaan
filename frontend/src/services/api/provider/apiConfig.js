const DEFAULT_RAW_API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const DEFAULT_API_TIMEOUT_MS = 15_000;

function normalizeV1BaseUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    return 'http://localhost:3000/api/v1';
  }
  return trimmed.endsWith('/v1') ? trimmed : `${trimmed}/v1`;
}

let configuredBaseUrl = normalizeV1BaseUrl(DEFAULT_RAW_API_URL);
let configuredTimeoutMs = DEFAULT_API_TIMEOUT_MS;

export function getApiConfig() {
  return {
    baseUrl: configuredBaseUrl,
    timeoutMs: configuredTimeoutMs,
    isDevelopment: Boolean(import.meta.env.DEV),
  };
}

export function setApiBaseUrl(baseUrl) {
  const normalized = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!normalized) {
    throw new Error('API base URL cannot be empty');
  }
  configuredBaseUrl = normalizeV1BaseUrl(normalized);
}

export function setApiTimeout(timeoutMs) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error('API timeout must be a positive number');
  }
  configuredTimeoutMs = timeoutMs;
}

export function resetApiConfig() {
  configuredBaseUrl = normalizeV1BaseUrl(DEFAULT_RAW_API_URL);
  configuredTimeoutMs = DEFAULT_API_TIMEOUT_MS;
}

export const API_CONFIG = {
  get baseUrl() {
    return configuredBaseUrl;
  },
  get timeoutMs() {
    return configuredTimeoutMs;
  },
  defaultHeaders: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
};
