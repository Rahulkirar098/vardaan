import type { ApiPaginationMeta, ApiSuccessResponse } from '../provider';

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | string;

export interface LeaveRecord {
  _id?: string;
  id?: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays?: number;
  reason?: string | null;
  status: LeaveStatus;
  createdAt?: string;
}

export interface MyLeavesQueryParams {
  page?: number;
  limit?: number;
  status?: LeaveStatus;
  leaveType?: string;
}

export interface MyLeavesData extends ApiPaginationMeta {
  leaves: LeaveRecord[];
  data?: LeaveRecord[];
}

export type MyLeavesResponse = ApiSuccessResponse<MyLeavesData>;
