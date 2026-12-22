import {
  API_ENDPOINTS,
  apiClient,
  normalizeApiError,
} from '../provider';
import type {
  ChangePasswordRequest,
  ChangePasswordResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  GetCurrentUserResponse,
  LoginRequest,
  LoginResponse,
  LogoutResponse,
  UpdateProfileRequest,
  UpdateProfileResponse,
} from './auth.types';

const ME_CACHE_TTL_MS = 10000;
let inFlightMePromise: Promise<GetCurrentUserResponse> | null = null;
let inFlightMeToken: symbol | null = null;
let cachedMeResponse: GetCurrentUserResponse | null = null;
let cachedMeTimestamp = 0;

export function clearAuthMeCache(): void {
  inFlightMePromise = null;
  inFlightMeToken = null;
  cachedMeResponse = null;
  cachedMeTimestamp = 0;
}

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  try {
    clearAuthMeCache();
    const response = await apiClient.post<LoginResponse>(
      API_ENDPOINTS.auth.login,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function logout(): Promise<LogoutResponse> {
  try {
    clearAuthMeCache();
    const response = await apiClient.post<LogoutResponse>(
      API_ENDPOINTS.auth.logout,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export interface GetCurrentUserOptions {
  useCache?: boolean;
}

export async function getCurrentUser(
  options: GetCurrentUserOptions = {},
): Promise<GetCurrentUserResponse> {
  const { useCache = false } = options;
  const now = Date.now();
  if (useCache && cachedMeResponse && now - cachedMeTimestamp < ME_CACHE_TTL_MS) {
    return cachedMeResponse;
  }
  if (inFlightMePromise) {
    return inFlightMePromise;
  }

  const requestToken = Symbol('auth-me');
  inFlightMeToken = requestToken;
  inFlightMePromise = (async () => {
    try {
      const response = await apiClient.get<GetCurrentUserResponse>(
        API_ENDPOINTS.auth.me,
      );
      if (inFlightMeToken === requestToken) {
        cachedMeResponse = response.data;
        cachedMeTimestamp = Date.now();
      }
      return response.data;
    } catch (error) {
      throw normalizeApiError(error);
    } finally {
      if (inFlightMeToken === requestToken) {
        inFlightMePromise = null;
        inFlightMeToken = null;
      }
    }
  })();

  return inFlightMePromise;
}

export async function forgotPassword(
  payload: ForgotPasswordRequest,
): Promise<ForgotPasswordResponse> {
  try {
    const response = await apiClient.post<ForgotPasswordResponse>(
      API_ENDPOINTS.auth.forgotPassword,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateProfile(
  payload: UpdateProfileRequest,
): Promise<UpdateProfileResponse> {
  try {
    clearAuthMeCache();
    const response = await apiClient.patch<UpdateProfileResponse>(
      API_ENDPOINTS.auth.profile,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function changePassword(
  payload: ChangePasswordRequest,
): Promise<ChangePasswordResponse> {
  try {
    clearAuthMeCache();
    const response = await apiClient.post<ChangePasswordResponse>(
      API_ENDPOINTS.auth.changePassword,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const authService = {
  login,
  logout,
  getCurrentUser,
  forgotPassword,
  updateProfile,
  changePassword,
} as const;
