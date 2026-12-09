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

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  try {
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
    const response = await apiClient.post<LogoutResponse>(
      API_ENDPOINTS.auth.logout,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getCurrentUser(): Promise<GetCurrentUserResponse> {
  try {
    const response = await apiClient.get<GetCurrentUserResponse>(
      API_ENDPOINTS.auth.me,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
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
