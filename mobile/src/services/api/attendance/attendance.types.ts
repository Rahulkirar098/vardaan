import type { ApiSuccessResponse } from '../provider';

export type AttendanceStatus =
  | 'PRESENT'
  | 'HALF_DAY'
  | 'ABSENT'
  | 'CHECKED_OUT'
  | string;

export interface AttendanceRecord {
  _id?: string;
  id?: string;
  hospitalId?: string;
  employeeId?: string;
  userId?: string | null;
  dateStr?: string;
  date?: string;
  status?: AttendanceStatus;
  checkIn?: string | null;
  checkOut?: string | null;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  workingMinutes?: number | null;
  notes?: string | null;
}

export interface CheckInOutRequest {
  dateStr?: string;
  notes?: string;
}

export interface AttendanceStatsParams {
  month?: number;
  year?: number;
  scope?: 'hospital' | 'self';
}

export interface AttendanceStatsData {
  present: number;
  halfDay: number;
  absent: number;
  workingDays: number;
  totalRecords: number;
  totalWorkingMinutes: number;
  averageWorkingHoursPerDay: string;
}

export type TodayAttendanceResponse = ApiSuccessResponse<AttendanceRecord | null>;
export type CheckInOutResponse = ApiSuccessResponse<AttendanceRecord>;
export type AttendanceStatsResponse = ApiSuccessResponse<AttendanceStatsData>;
