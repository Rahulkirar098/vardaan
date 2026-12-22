import axios from 'axios';
import { API_CONFIG } from './apiConfig';
import { registerApiInterceptors } from './apiInterceptor';

export const apiClient = axios.create({
  baseURL: API_CONFIG.baseUrl,
  timeout: API_CONFIG.timeoutMs,
  headers: {
    ...API_CONFIG.defaultHeaders,
  },
});

registerApiInterceptors(apiClient);
