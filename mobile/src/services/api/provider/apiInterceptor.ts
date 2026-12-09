import {
  isAxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import { API_CONFIG } from './apiConfig';
import { normalizeApiError } from './apiError';
import { PUBLIC_AUTH_ENDPOINTS } from './endpoints';

export type AuthTokenProvider = () => Promise<string | null> | string | null;
export type UnauthorizedHandler = () => Promise<void> | void;

export interface ApiAuthHandlers {
  getAccessToken?: AuthTokenProvider;
  onUnauthorized?: UnauthorizedHandler;
}

let tokenProvider: AuthTokenProvider | null = null;
let unauthorizedHandler: UnauthorizedHandler | null = null;
let isHandlingUnauthorized = false;

const registeredClients = new WeakSet<AxiosInstance>();
const clientInterceptorIds = new WeakMap<
  AxiosInstance,
  { requestId: number; responseId: number }
>();

/**
 * Registers dependency-injected token lookup and global 401 expiry callbacks
 * so the API provider stays decoupled from Redux, navigation, and Keychain.
 */
export function configureApiAuthHandlers(handlers: ApiAuthHandlers): void {
  if ('getAccessToken' in handlers) {
    tokenProvider = handlers.getAccessToken ?? null;
  }
  if ('onUnauthorized' in handlers) {
    unauthorizedHandler = handlers.onUnauthorized ?? null;
  }
}

export function resetApiAuthHandlers(): void {
  tokenProvider = null;
  unauthorizedHandler = null;
  isHandlingUnauthorized = false;
}

export function isPublicAuthRequest(url?: string): boolean {
  if (!url) {
    return false;
  }
  return PUBLIC_AUTH_ENDPOINTS.some(endpoint => url.includes(endpoint));
}

async function handleRequest(
  config: InternalAxiosRequestConfig,
): Promise<InternalAxiosRequestConfig> {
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

async function handleResponseError(error: unknown): Promise<never> {
  const normalized = normalizeApiError(error);
  const requestConfig = isAxiosError(error) ? error.config : undefined;
  const requestUrl =
    typeof requestConfig?.url === 'string' ? requestConfig.url : undefined;
  const requestHadAuthHeader = Boolean(requestConfig?.headers?.Authorization);

  // Skip global session expiry for invalid login credentials / public routes
  // and coalesce concurrent 401 expirations.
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

/**
 * Registers shared request and response interceptors once per Axios instance.
 * Calling repeatedly for the same instance is a safe no-op.
 */
export function registerApiInterceptors(client: AxiosInstance): void {
  if (registeredClients.has(client)) {
    return;
  }

  const requestId = client.interceptors.request.use(handleRequest, error =>
    Promise.reject(normalizeApiError(error)),
  );
  const responseId = client.interceptors.response.use(
    response => response,
    handleResponseError,
  );

  registeredClients.add(client);
  clientInterceptorIds.set(client, { requestId, responseId });
}

export function ejectApiInterceptors(client: AxiosInstance): void {
  const ids = clientInterceptorIds.get(client);
  if (!ids) {
    return;
  }
  client.interceptors.request.eject(ids.requestId);
  client.interceptors.response.eject(ids.responseId);
  registeredClients.delete(client);
  clientInterceptorIds.delete(client);
}
