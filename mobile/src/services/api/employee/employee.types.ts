import type { ApiPaginationMeta, ApiSuccessResponse } from '../provider';

export type EmploymentStatus = 'ACTIVE' | 'INACTIVE';
export type EmployeeGender = 'male' | 'female' | 'other';
export type InvitationStatus = 'pending' | 'accepted' | 'expired' | 'cancelled';

export interface EmployeeUserRef {
  _id?: string;
  id?: string;
  role?: string;
  status?: string;
  phone?: string | null;
  aadharNumber?: string | null;
  registrationNumber?: string | null;
  address?: string | null;
  permissions?: string[];
  modules?: string[];
}

export interface EmployeePositionRef {
  _id: string;
  name: string;
  rosterEligible?: boolean;
  status?: string;
}

export interface EmployeeCreatorRef {
  _id?: string;
  name?: string;
  email?: string;
  role?: string;
}

export interface EmployeeRecord {
  _id: string;
  id?: string;
  hospitalId?: string;
  employeeId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  gender?: EmployeeGender | string | null;
  positionId?: EmployeePositionRef | null;
  userId?: EmployeeUserRef | null;
  dateOfJoining?: string | null;
  lastWorkingDay?: string | null;
  employmentStatus: EmploymentStatus;
  avatarUrl?: string | null;
  avatar?: string | null;
  profileImage?: string | null;
  createdBy?: EmployeeCreatorRef | string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmployeeListData {
  employees?: EmployeeRecord[];
  data?: EmployeeRecord[];
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  pagination?: ApiPaginationMeta;
}

export interface EmployeeStatsData {
  total: number;
  active: number;
  inactive: number;
  pendingInvitations: number;
}

export interface InvitationRecord {
  _id: string;
  id?: string;
  employeeId?: string;
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string | null;
  gender?: string | null;
  positionId?: { _id?: string; name?: string } | null;
  status: InvitationStatus;
  expiresAt?: string;
  createdAt?: string;
}

export interface ListEmployeesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: EmploymentStatus | '';
  role?: string;
  positionId?: string;
  rosterEligible?: boolean;
}

export interface InviteEmployeePayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  gender?: EmployeeGender | string;
  positionId: string;
  dateOfJoining?: string;
  employeeId?: string;
}

export interface UpdateEmployeePayload {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  gender?: EmployeeGender | string | null;
  positionId?: string;
  dateOfJoining?: string;
  lastWorkingDay?: string | null;
}

export type EmployeeListResponse = ApiSuccessResponse<EmployeeListData>;
export type EmployeeDetailResponse = ApiSuccessResponse<EmployeeRecord>;
export type EmployeeStatsResponse = ApiSuccessResponse<EmployeeStatsData>;
export type InvitationListResponse = ApiSuccessResponse<InvitationRecord[]>;
export type InviteEmployeeResponse = ApiSuccessResponse<InvitationRecord>;
export type UpdateEmployeeResponse = ApiSuccessResponse<EmployeeRecord>;
export type UpdateEmployeeStatusResponse = ApiSuccessResponse<{
  id: string;
  employeeId?: string;
  firstName: string;
  lastName: string;
  employmentStatus: EmploymentStatus;
}>;
