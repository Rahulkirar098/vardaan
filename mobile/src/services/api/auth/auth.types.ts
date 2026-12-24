import type { ApiMessageResponse, ApiSuccessResponse } from '../provider';

export type AuthUserRole = 'super_admin' | 'admin' | 'employee';

export type AuthUserStatus = 'active' | 'inactive';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginUserData {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender?: string | null;
  aadharNumber?: string | null;
  registrationNumber?: string | null;
  address?: string | null;
  role: AuthUserRole;
  hospitalId: string | null;
  hospitalName: string | null;
  employeeId: string | null;
  positionName: string | null;
  status: AuthUserStatus;
  permissions: string[];
  modules: string[];
}

export interface LoginResponseData {
  token: string;
  user: LoginUserData;
}

export type LoginResponse = ApiSuccessResponse<LoginResponseData>;

export type LogoutResponse = ApiMessageResponse;

export interface CurrentUserData {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender?: string | null;
  aadharNumber?: string | null;
  registrationNumber?: string | null;
  address?: string | null;
  role: AuthUserRole;
  hospitalId: string | null;
  hospitalName: string | null;
  hospitalLocation: string | null;
  employeeId: string | null;
  employeeCode: string | null;
  dateOfJoining: string | null;
  positionName: string | null;
  rosterEligible?: boolean;
  status: AuthUserStatus;
  permissions: string[];
  modules: string[];
}

export type GetCurrentUserResponse = ApiSuccessResponse<CurrentUserData>;

export interface ForgotPasswordRequest {
  email: string;
}

export type ForgotPasswordResponse = ApiMessageResponse;

export interface UpdateProfileRequest {
  name: string;
  phone?: string;
  aadharNumber?: string;
  registrationNumber?: string;
  address?: string;
}

export interface UpdateProfileResponseData {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender?: string | null;
  aadharNumber?: string | null;
  registrationNumber?: string | null;
  address?: string | null;
  role: AuthUserRole;
  status: AuthUserStatus;
  hospitalId: string | null;
  permissions: string[];
}

export type UpdateProfileResponse = ApiSuccessResponse<UpdateProfileResponseData>;

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export type ChangePasswordResponse = ApiMessageResponse;
