import { isAxiosError } from 'axios';
import { API_CONFIG } from './apiConfig';
import { normalizeApiError } from './apiError';
import { PUBLIC_AUTH_ENDPOINTS } from './endpoints';

let tokenProvider = null;
let unauthorizedHandler = null;
let isHandlingUnauthorized = false;

const registeredClients = new WeakSet();
const clientInterceptorIds = new WeakMap();

export function configureApiAuthHandlers(handlers = {}) {
  if ('getAccessToken' in handlers) {
    tokenProvider = handlers.getAccessToken ?? null;
  }
  if ('onUnauthorized' in handlers) {
    unauthorizedHandler = handlers.onUnauthorized ?? null;
  }
}

export function resetApiAuthHandlers() {
  tokenProvider = null;
  unauthorizedHandler = null;
  isHandlingUnauthorized = false;
}

export function isPublicAuthRequest(url) {
  if (!url) {
    return false;
  }
  return PUBLIC_AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));
}

async function handleRequest(config) {
  config.baseURL = config.baseURL ?? API_CONFIG.baseUrl;
  config.timeout = config.timeout ?? API_CONFIG.timeoutMs;

  if (!config.headers.Authorization && tokenProvider) {
    const token = await tokenProvider();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
}

async function handleResponseError(error) {
  const normalized = normalizeApiError(error);
  const requestConfig = isAxiosError(error) ? error.config : undefined;
  const requestUrl =
    typeof requestConfig?.url === 'string' ? requestConfig.url : undefined;
  const requestHadAuthHeader = Boolean(requestConfig?.headers?.Authorization);

  if (
    normalized.isUnauthorized &&
    !isPublicAuthRequest(requestUrl) &&
    requestHadAuthHeader &&
    unauthorizedHandler &&
    !isHandlingUnauthorized
  ) {
    isHandlingUnauthorized = true;
    try {
      await unauthorizedHandler();
    } finally {
      isHandlingUnauthorized = false;
    }
  }

  return Promise.reject(normalized);
}

export function registerApiInterceptors(client) {
  if (registeredClients.has(client)) {
    return;
  }

  const requestId = client.interceptors.request.use(handleRequest, (error) =>
    Promise.reject(normalizeApiError(error)),
  );
  const responseId = client.interceptors.response.use(
    (response) => response,
    handleResponseError,
  );

  registeredClients.add(client);
  clientInterceptorIds.set(client, { requestId, responseId });
}

export function ejectApiInterceptors(client) {
  const ids = clientInterceptorIds.get(client);
  if (!ids) {
    return;
  }

  client.interceptors.request.eject(ids.requestId);
  client.interceptors.response.eject(ids.responseId);
  clientInterceptorIds.delete(client);
  registeredClients.delete(client);
}
