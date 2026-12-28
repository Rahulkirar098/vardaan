import type { ApiPaginationMeta, ApiSuccessResponse } from '../provider';

export type AttendanceStatus =
  | 'PRESENT'
  | 'HALF_DAY'
  | 'ABSENT'
  | 'ON_LEAVE'
  | string;

export type RegularizationStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | string;

export type RequestedAttendanceStatus = 'PRESENT' | 'HALF_DAY';

export interface PopulatedPositionRef {
  _id?: string;
  name?: string;
  code?: string;
}

export interface PopulatedEmployeeRef {
  _id?: string;
  firstName?: string;
  lastName?: string;
  employeeId?: string;
  email?: string;
  department?: string;
  status?: string;
  positionId?: PopulatedPositionRef | null;
}

export interface AttendanceRecord {
  _id?: string;
  id?: string;
  hospitalId?: string;
  employeeId?: string;
  userId?: string | null;
  rosterAssignmentId?: string | null;
  dateStr?: string;
  date?: string;
  status?: AttendanceStatus;
  checkIn?: string | null;
  checkOut?: string | null;
  workingMinutes?: number | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface WorkforceAttendanceRecord
  extends Omit<AttendanceRecord, 'employeeId'> {
  employeeId?: PopulatedEmployeeRef | string | null;
}

export interface RegularizationRecord {
  _id: string;
  id?: string;
  hospitalId?: string;
  employeeId?: PopulatedEmployeeRef | string | null;
  attendanceId?: AttendanceRecord | null;
  date?: string;
  dateStr?: string;
  requestedStatus: RequestedAttendanceStatus | string;
  requestedCheckIn?: string | null;
  requestedCheckOut?: string | null;
  reason?: string | null;
  status: RegularizationStatus;
  submittedAt?: string;
  createdAt?: string;
  cancelledAt?: string | null;
  reviewedAt?: string | null;
  reviewReason?: string | null;
  reviewedBy?: {
    _id?: string;
    name?: string;
    email?: string;
    role?: string;
  } | null;
}

export interface CheckInOutRequest {
  dateStr?: string;
  notes?: string;
}

export interface AttendanceStatsParams {
  month?: number;
  year?: number;
  dateStr?: string;
  search?: string;
  includeAbsent?: boolean;
  scope?: 'hospital' | 'self';
}

export interface MyAttendanceQueryParams {
  dateStr?: string;
  startDate?: string;
  endDate?: string;
  month?: number;
  year?: number;
  status?: AttendanceStatus;
}

export interface HospitalAttendanceQueryParams {
  dateStr?: string;
  startDate?: string;
  endDate?: string;
  month?: number;
  year?: number;
  search?: string;
  employeeId?: string;
  status?: AttendanceStatus;
  includeAbsent?: boolean;
  page?: number;
  limit?: number;
}

export interface CreateRegularizationRequest {
  date?: string;
  dateStr?: string;
  requestedStatus: RequestedAttendanceStatus;
  requestedCheckIn?: string | null;
  requestedCheckOut?: string | null;
  isOvernightShift?: boolean;
  reason: string;
}

export interface MyRegularizationsQueryParams {
  status?: RegularizationStatus;
  startDate?: string;
  endDate?: string;
  month?: number;
  year?: number;
}

export interface HospitalRegularizationsQueryParams {
  status?: RegularizationStatus;
  startDate?: string;
  endDate?: string;
  month?: number;
  year?: number;
  search?: string;
  employeeId?: string;
  page?: number;
  limit?: number;
}

export interface RejectRegularizationRequest {
  reviewReason?: string;
  reason?: string;
}

export interface AttendanceStatsData {
  present: number;
  halfDay: number;
  absent: number;
  onLeave?: number;
  workingDays: number;
  activeStaff?: number;
  attendanceRate?: number;
  totalRecords: number;
  totalWorkingMinutes: number;
  averageWorkingHoursPerDay: string;
}

export type TodayAttendanceResponse = ApiSuccessResponse<AttendanceRecord | null>;
export type CheckInOutResponse = ApiSuccessResponse<AttendanceRecord>;
export type MyAttendanceResponse = ApiSuccessResponse<AttendanceRecord[]>;
export type AttendanceStatsResponse = ApiSuccessResponse<AttendanceStatsData>;

export interface HospitalAttendanceResponse
  extends ApiSuccessResponse<WorkforceAttendanceRecord[]> {
  meta?: Partial<ApiPaginationMeta>;
}

export type MyRegularizationsResponse = ApiSuccessResponse<
  RegularizationRecord[]
>;

export interface HospitalRegularizationsResponse
  extends ApiSuccessResponse<RegularizationRecord[]> {
  meta?: Partial<ApiPaginationMeta>;
}

export type RegularizationActionResponse =
  ApiSuccessResponse<RegularizationRecord>;
