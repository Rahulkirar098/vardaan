import axios, { AxiosError, AxiosHeaders } from 'axios';
import { Platform } from 'react-native';
import {
  API_CONFIG,
  API_ENDPOINTS,
  apiClient,
  configureApiAuthHandlers,
  DEFAULT_API_TIMEOUT_MS,
  ejectApiInterceptors,
  getApiConfig,
  normalizeApiError,
  registerApiInterceptors,
  resetApiAuthHandlers,
  resetApiConfig,
  setApiBaseUrl,
  setApiTimeout,
} from '../src/services/api/provider';

describe('Shared API Provider', () => {
  afterEach(() => {
    resetApiConfig();
    resetApiAuthHandlers();
    jest.restoreAllMocks();
  });

  describe('apiConfig', () => {
    it('provides platform-aware dev base URL and supports overrides', () => {
      const expectedDefault =
        Platform.OS === 'android'
          ? 'http://10.0.2.2:3000/api/v1'
          : 'http://localhost:3000/api/v1';

      expect(API_CONFIG.baseUrl).toBe(expectedDefault);
      expect(API_CONFIG.timeoutMs).toBe(DEFAULT_API_TIMEOUT_MS);

      setApiBaseUrl('https://staging.vardaan.org/api/v1///');
      setApiTimeout(25_000);
      expect(getApiConfig()).toMatchObject({
        baseUrl: 'https://staging.vardaan.org/api/v1',
        timeoutMs: 25_000,
      });

      resetApiConfig();
      expect(API_CONFIG.baseUrl).toBe(expectedDefault);
      expect(API_CONFIG.timeoutMs).toBe(DEFAULT_API_TIMEOUT_MS);
    });
  });

  describe('normalizeApiError', () => {
    it('normalizes HTTP, timeout, network, cancel, and unknown errors safely', () => {
      const headers = new AxiosHeaders();
      const httpErr = new AxiosError(
        'Request failed with status code 403',
        'ERR_BAD_REQUEST',
        { headers },
        undefined,
        {
          status: 403,
          statusText: 'Forbidden',
          headers,
          config: { headers },
          data: {
            success: false,
            code: 'EMPLOYMENT_ENDED',
            message: 'Your employment with this hospital has ended.',
          },
        },
      );

      expect(normalizeApiError(httpErr)).toEqual({
        name: 'ApiError',
        message: 'Your employment with this hospital has ended.',
        statusCode: 403,
        code: 'EMPLOYMENT_ENDED',
        kind: 'HTTP_ERROR',
        isNetworkError: false,
        isUnauthorized: false,
        details: {
          success: false,
          code: 'EMPLOYMENT_ENDED',
          message: 'Your employment with this hospital has ended.',
        },
      });

      const networkErr = new AxiosError('Network Error', 'ERR_NETWORK');
      expect(normalizeApiError(networkErr)).toMatchObject({
        kind: 'NETWORK_ERROR',
        statusCode: null,
        isNetworkError: true,
        isUnauthorized: false,
      });

      const timeoutErr = new AxiosError(
        'timeout of 15000ms exceeded',
        'ECONNABORTED',
      );
      expect(normalizeApiError(timeoutErr)).toMatchObject({
        kind: 'TIMEOUT_ERROR',
        code: 'ECONNABORTED',
        isNetworkError: true,
      });

      const cancelErr = new AxiosError('canceled', 'ERR_CANCELED');
      expect(normalizeApiError(cancelErr)).toMatchObject({
        kind: 'CANCELLED',
        isNetworkError: false,
      });

      expect(normalizeApiError(new Error('Plain failure'))).toEqual({
        name: 'ApiError',
        message: 'Plain failure',
        statusCode: null,
        code: null,
        kind: 'UNKNOWN_ERROR',
        isNetworkError: false,
        isUnauthorized: false,
      });

      expect(normalizeApiError('unexpected')).toEqual({
        name: 'ApiError',
        message: 'An unexpected error occurred.',
        statusCode: null,
        code: null,
        kind: 'UNKNOWN_ERROR',
        isNetworkError: false,
        isUnauthorized: false,
      });
    });
  });

  describe('apiInterceptor & axios instance', () => {
    it('exports one configured Axios instance and injects token safely without triggering login 401 logout', async () => {
      expect(apiClient.defaults.baseURL).toBe(API_CONFIG.baseUrl);
      expect(apiClient.defaults.timeout).toBe(DEFAULT_API_TIMEOUT_MS);

      const client = axios.create({ baseURL: API_CONFIG.baseUrl });
      const getAccessToken = jest.fn().mockResolvedValue('jwt-token-123');
      const onUnauthorized = jest.fn().mockResolvedValue(undefined);

      configureApiAuthHandlers({ getAccessToken, onUnauthorized });

      registerApiInterceptors(client);
      registerApiInterceptors(client);

      const requestHandlers = (
        client.interceptors.request as unknown as {
          handlers: Array<unknown>;
        }
      ).handlers;
      const responseHandlers = (
        client.interceptors.response as unknown as {
          handlers: Array<unknown>;
        }
      ).handlers;

      expect(requestHandlers.filter(Boolean)).toHaveLength(1);
      expect(responseHandlers.filter(Boolean)).toHaveLength(1);

      // 401 from /auth/login must NOT invoke global onUnauthorized
      client.defaults.adapter = async config => {
        const headers = new AxiosHeaders();
        throw new AxiosError(
          'Invalid credentials',
          'ERR_BAD_REQUEST',
          config,
          undefined,
          {
            status: 401,
            statusText: 'Unauthorized',
            headers,
            config,
            data: { success: false, message: 'Invalid email or password' },
          },
        );
      };

      await expect(
        client.post(API_ENDPOINTS.auth.login, {
          email: 'user@vardaan.org',
          password: 'wrong',
        }),
      ).rejects.toMatchObject({
        name: 'ApiError',
        statusCode: 401,
        isUnauthorized: true,
        message: 'Invalid email or password',
      });
      expect(onUnauthorized).not.toHaveBeenCalled();

      // 401 from protected /auth/me with attached token MUST trigger onUnauthorized once
      let capturedAuthHeader: unknown;
      client.defaults.adapter = async config => {
        capturedAuthHeader = config.headers.Authorization;
        const headers = new AxiosHeaders();
        throw new AxiosError('Expired', 'ERR_BAD_REQUEST', config, undefined, {
          status: 401,
          statusText: 'Unauthorized',
          headers,
          config,
          data: { success: false, message: 'Token has been revoked' },
        });
      };

      await expect(client.get(API_ENDPOINTS.auth.me)).rejects.toMatchObject({
        statusCode: 401,
        isUnauthorized: true,
        message: 'Token has been revoked',
      });
      expect(capturedAuthHeader).toBe('Bearer jwt-token-123');
      expect(onUnauthorized).toHaveBeenCalledTimes(1);

      ejectApiInterceptors(client);
    });
  });
});
