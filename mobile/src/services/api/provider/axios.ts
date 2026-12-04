import axios, { type AxiosInstance } from 'axios';
import { API_CONFIG } from './apiConfig';
import { registerApiInterceptors } from './apiInterceptor';

/**
 * Single shared Axios instance used across the mobile application.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.baseUrl,
  timeout: API_CONFIG.timeoutMs,
  headers: {
    ...API_CONFIG.defaultHeaders,
  },
});

registerApiInterceptors(apiClient);
