import { AxiosError, AxiosHeaders } from 'axios';
import {
  API_ENDPOINTS,
  apiClient,
  authService,
  changePassword,
  clearAuthMeCache,
  forgotPassword,
  getCurrentUser,
  login,
  logout,
  updateProfile,
  type ChangePasswordResponse,
  type ForgotPasswordResponse,
  type GetCurrentUserResponse,
  type LoginResponse,
  type LogoutResponse,
  type UpdateProfileResponse,
} from '../src/services/api';

describe('Authentication API Service', () => {
  afterEach(() => {
    clearAuthMeCache();
    jest.restoreAllMocks();
  });

  test('login posts credentials to /auth/login and preserves data.token and user payload', async () => {
    const mockResponse: LoginResponse = {
      success: true,
      message: 'Login successful',
      data: {
        token: 'jwt-auth-token-value',
        user: {
          id: 'user-1',
          name: 'Dr. Ananya Sharma',
          email: 'ananya@vardaan.org',
          phone: '9876543210',
          role: 'admin',
          hospitalId: 'hosp-1',
          hospitalName: 'Vardaan General',
          employeeId: null,
          positionName: null,
          status: 'active',
          permissions: ['employees:read'],
          modules: ['core', 'hrms'],
        },
      },
    };

    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockResolvedValueOnce({ data: mockResponse });

    const payload = {
      email: 'ananya@vardaan.org',
      password: 'Password@123',
    };
    const result = await login(payload);

    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.login, payload);
    expect(result).toEqual(mockResponse);
    expect(result.data.token).toBe('jwt-auth-token-value');
    expect(result.data.user.role).toBe('admin');
    expect(authService.login).toBe(login);
  });

  test('getCurrentUser requests /auth/me and returns hydrated current user payload', async () => {
    const mockResponse: GetCurrentUserResponse = {
      success: true,
      message: 'Current user retrieved successfully',
      data: {
        id: 'user-2',
        name: 'Nurse Kiran',
        email: 'kiran@vardaan.org',
        phone: null,
        role: 'employee',
        hospitalId: 'hosp-1',
        hospitalName: 'Vardaan General',
        hospitalLocation: 'Pune, Maharashtra',
        employeeId: 'emp-10',
        employeeCode: 'EMP-010',
        dateOfJoining: '2026-01-15T00:00:00.000Z',
        positionName: 'Senior Nurse',
        status: 'active',
        permissions: [],
        modules: ['core'],
      },
    };

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockResolvedValueOnce({ data: mockResponse });

    const result = await getCurrentUser();

    expect(getSpy).toHaveBeenCalledTimes(1);
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.me);
    expect(result).toEqual(mockResponse);
    expect(result.data.employeeCode).toBe('EMP-010');
    expect(authService.getCurrentUser).toBe(getCurrentUser);
  });

  test('forgotPassword posts email to /auth/forgot-password', async () => {
    const mockResponse: ForgotPasswordResponse = {
      success: true,
      message:
        'If an account exists for this email, a password reset link has been sent.',
    };

    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockResolvedValueOnce({ data: mockResponse });

    const payload = { email: 'user@vardaan.org' };
    const result = await forgotPassword(payload);

    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.auth.forgotPassword,
      payload,
    );
    expect(result).toEqual(mockResponse);
    expect(authService.forgotPassword).toBe(forgotPassword);
  });

  test('logout posts to /auth/logout and returns backend message envelope', async () => {
    const mockResponse: LogoutResponse = {
      success: true,
      message: 'Logout successful',
    };

    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockResolvedValueOnce({ data: mockResponse });

    const result = await logout();

    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.logout);
    expect(result).toEqual(mockResponse);
    expect(authService.logout).toBe(logout);
  });

  test('propagates normalized API errors preserving backend message, status code, and error code', async () => {
    const headers = new AxiosHeaders();
    const backendError = new AxiosError(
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
          message:
            'Your employment with this hospital has ended. Please contact the hospital administrator.',
        },
      },
    );

    jest.spyOn(apiClient, 'post').mockRejectedValueOnce(backendError);

    await expect(
      login({ email: 'former@vardaan.org', password: 'Password@123' }),
    ).rejects.toEqual({
      name: 'ApiError',
      message:
        'Your employment with this hospital has ended. Please contact the hospital administrator.',
      statusCode: 403,
      code: 'EMPLOYMENT_ENDED',
      kind: 'HTTP_ERROR',
      isNetworkError: false,
      isUnauthorized: false,
      details: {
        success: false,
        code: 'EMPLOYMENT_ENDED',
        message:
          'Your employment with this hospital has ended. Please contact the hospital administrator.',
      },
    });

    const unauthorizedError = new AxiosError(
      'Unauthorized',
      'ERR_BAD_REQUEST',
      { headers },
      undefined,
      {
        status: 401,
        statusText: 'Unauthorized',
        headers,
        config: { headers },
        data: {
          success: false,
          message: 'Authorization header is required',
        },
      },
    );

    jest.spyOn(apiClient, 'post').mockRejectedValueOnce(unauthorizedError);

    await expect(logout()).rejects.toMatchObject({
      name: 'ApiError',
      statusCode: 401,
      isUnauthorized: true,
      message: 'Authorization header is required',
    });
  });

  test('updateProfile patches /auth/profile and changePassword posts to /auth/change-password', async () => {
    const mockProfileResponse: UpdateProfileResponse = {
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: 'user-1',
        name: 'Dr. Asha Patel',
        email: 'asha@vardaan.org',
        phone: '+91 98260 11223',
        role: 'admin',
        status: 'active',
        hospitalId: 'hosp-1',
        permissions: [],
      },
    };

    const patchSpy = jest
      .spyOn(apiClient, 'patch')
      .mockResolvedValueOnce({ data: mockProfileResponse });

    const profileRes = await updateProfile({
      name: 'Dr. Asha Patel',
      phone: '+91 98260 11223',
    });

    expect(patchSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.profile, {
      name: 'Dr. Asha Patel',
      phone: '+91 98260 11223',
    });
    expect(profileRes).toEqual(mockProfileResponse);
    expect(authService.updateProfile).toBe(updateProfile);

    const mockPasswordResponse: ChangePasswordResponse = {
      success: true,
      message: 'Password changed successfully',
    };
    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockResolvedValueOnce({ data: mockPasswordResponse });

    const passwordRes = await changePassword({
      currentPassword: 'OldPassword1',
      newPassword: 'NewPassword2',
    });

    expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.changePassword, {
      currentPassword: 'OldPassword1',
      newPassword: 'NewPassword2',
    });
    expect(passwordRes).toEqual(mockPasswordResponse);
    expect(authService.changePassword).toBe(changePassword);
  });

  test('getCurrentUser deduplicates in-flight calls and supports short-lived caching', async () => {
    const mockResponse: GetCurrentUserResponse = {
      success: true,
      message: 'Current user retrieved successfully',
      data: {
        id: 'user-3',
        name: 'Anjali Kirar',
        email: 'anjali@vardaan.org',
        phone: null,
        role: 'employee',
        hospitalId: 'hosp-1',
        hospitalName: 'Vardaan General',
        hospitalLocation: null,
        employeeId: 'emp-3',
        employeeCode: 'EMP-003',
        dateOfJoining: null,
        positionName: 'Nurse',
        status: 'active',
        permissions: [],
        modules: ['core', 'hrms'],
      },
    };

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockResolvedValue({ data: mockResponse });

    const [first, second] = await Promise.all([
      getCurrentUser({ useCache: true }),
      getCurrentUser({ useCache: true }),
    ]);

    expect(getSpy).toHaveBeenCalledTimes(1);
    expect(first).toEqual(mockResponse);
    expect(second).toEqual(mockResponse);

    const third = await getCurrentUser({ useCache: true });
    expect(getSpy).toHaveBeenCalledTimes(1);
    expect(third).toEqual(mockResponse);

    clearAuthMeCache();
    await getCurrentUser({ useCache: true });
    expect(getSpy).toHaveBeenCalledTimes(2);
  });
});
