import { Platform } from 'react-native';

/**
 * Backend API base URL & timeout configuration.
 *
 * No `.env` loader (e.g. react-native-config) is installed in `mobile/package.json`.
 * - Android emulator connects to the host machine via `10.0.2.2`.
 * - iOS simulator connects to the host machine via `localhost`.
 * - Staging/production builds (and physical devices on LAN) must supply the
 *   deployed `/api/v1` base URL via `setApiBaseUrl(...)` or replace
 *   `PRODUCTION_API_BASE_URL_PLACEHOLDER` before release.
 */
const DEV_ANDROID_BASE_URL = 'http://10.0.2.2:3000/api/v1';
const DEV_IOS_BASE_URL = 'http://localhost:3000/api/v1';
const PRODUCTION_API_BASE_URL_PLACEHOLDER =
  'https://vardhan-backend.vercel.app/api/v1';

export const DEFAULT_API_TIMEOUT_MS = 15_000;

export const PUBLIC_WEB_URLS = {
  aboutUs: 'https://vardhan-lime.vercel.app/about',
  privacyPolicy: 'https://vardhan-lime.vercel.app/privacy',
  termsPolicy: 'https://vardhan-lime.vercel.app/terms',
  deleteAccount: 'https://vardhan-lime.vercel.app/delete-account',
} as const;

export interface ApiEnvironmentConfig {
  baseUrl: string;
  timeoutMs: number;
  isDevelopment: boolean;
  isPlaceholderProductionUrl: boolean;
}

function getDefaultBaseUrl(): string {
  if (!__DEV__) {
    return PRODUCTION_API_BASE_URL_PLACEHOLDER;
  }
  return Platform.OS === 'android' ? DEV_ANDROID_BASE_URL : DEV_IOS_BASE_URL;
}

let configuredBaseUrl = getDefaultBaseUrl();
let configuredTimeoutMs = DEFAULT_API_TIMEOUT_MS;

export function getApiConfig(): ApiEnvironmentConfig {
  return {
    baseUrl: configuredBaseUrl,
    timeoutMs: configuredTimeoutMs,
    isDevelopment: __DEV__,
    isPlaceholderProductionUrl:
      configuredBaseUrl === PRODUCTION_API_BASE_URL_PLACEHOLDER,
  };
}

export function setApiBaseUrl(baseUrl: string): void {
  const normalized = baseUrl.trim().replace(/\/+$/, '');
  if (!normalized) {
    throw new Error('API base URL cannot be empty');
  }
  configuredBaseUrl = normalized;
}

export function setApiTimeout(timeoutMs: number): void {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error('API timeout must be a positive number');
  }
  configuredTimeoutMs = timeoutMs;
}

export function resetApiConfig(): void {
  configuredBaseUrl = getDefaultBaseUrl();
  configuredTimeoutMs = DEFAULT_API_TIMEOUT_MS;
}

export const API_CONFIG = {
  get baseUrl(): string {
    return configuredBaseUrl;
  },
  get timeoutMs(): number {
    return configuredTimeoutMs;
  },
  defaultHeaders: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
} as const;
