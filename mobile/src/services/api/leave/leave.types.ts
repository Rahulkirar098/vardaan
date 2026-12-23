import type { ApiPaginationMeta, ApiSuccessResponse } from '../provider';

export type LeaveType =
  | 'CASUAL'
  | 'SICK'
  | 'ANNUAL'
  | 'EMERGENCY'
  | 'UNPAID'
  | string;

export type HalfDaySession = 'FIRST_HALF' | 'SECOND_HALF';

export type LeaveStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'cancelled'
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | string;

export interface LeaveEmployeeSummary {
  _id?: string;
  id?: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  employeeId?: string;
  positionId?: {
    _id?: string;
    name?: string;
  } | null;
}

export interface LeaveActorSummary {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

export interface LeaveRecord {
  _id?: string;
  id?: string;
  hospitalId?: string;
  employeeId?: LeaveEmployeeSummary | string | null;
  appliedBy?: LeaveActorSummary | string | null;
  approvedBy?: LeaveActorSummary | null;
  rejectedBy?: LeaveActorSummary | null;
  cancelledBy?: LeaveActorSummary | null;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  totalDays?: number;
  isHalfDay?: boolean;
  halfDaySession?: HalfDaySession | null;
  reason?: string | null;
  rejectionReason?: string | null;
  status: LeaveStatus;
  approvedAt?: string | null;
  rejectedAt?: string | null;
  cancelledAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface LeaveQueryParams {
  page?: number;
  limit?: number;
  status?: LeaveStatus;
  leaveType?: string;
  search?: string;
  employeeId?: string;
  month?: number;
  year?: number;
  startDate?: string;
  endDate?: string;
}

export type MyLeavesQueryParams = LeaveQueryParams;

export type LeavePagination = ApiPaginationMeta;

export interface LeavesListData extends Partial<ApiPaginationMeta> {
  leaves: LeaveRecord[];
  data?: LeaveRecord[];
  pagination?: LeavePagination;
}

export type MyLeavesData = LeavesListData;
export type MyLeavesResponse = ApiSuccessResponse<LeavesListData>;
export type HospitalLeavesResponse = ApiSuccessResponse<LeavesListData>;

export interface LeaveStatsData {
  pending: number;
  approved: number;
  rejected: number;
  cancelled?: number;
  currentlyOnLeave: number;
  total: number;
}

export type LeaveStatsResponse = ApiSuccessResponse<{
  stats: LeaveStatsData;
}>;

export interface ApplyLeavePayload {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  isHalfDay?: boolean;
  halfDaySession?: HalfDaySession | null;
  totalDays?: number;
  reason: string;
}

export interface RejectLeavePayload {
  rejectionReason: string;
}

export type LeaveActionResponse = ApiSuccessResponse<{
  leave: LeaveRecord;
}>;
