import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type {
  AttendanceStatsParams,
  AttendanceStatsResponse,
  CheckInOutRequest,
  CheckInOutResponse,
  TodayAttendanceResponse,
} from './attendance.types';

export async function getTodayAttendance(
  dateStr?: string,
): Promise<TodayAttendanceResponse> {
  try {
    const response = await apiClient.get<TodayAttendanceResponse>(
      API_ENDPOINTS.hrms.attendance.today,
      dateStr ? { params: { dateStr } } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function checkIn(
  payload: CheckInOutRequest = {},
): Promise<CheckInOutResponse> {
  try {
    const response = await apiClient.post<CheckInOutResponse>(
      API_ENDPOINTS.hrms.attendance.checkIn,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function checkOut(
  payload: CheckInOutRequest = {},
): Promise<CheckInOutResponse> {
  try {
    const response = await apiClient.post<CheckInOutResponse>(
      API_ENDPOINTS.hrms.attendance.checkOut,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getAttendanceStats(
  params?: AttendanceStatsParams,
): Promise<AttendanceStatsResponse> {
  try {
    const response = await apiClient.get<AttendanceStatsResponse>(
      API_ENDPOINTS.hrms.attendance.stats,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const attendanceService = {
  getTodayAttendance,
  checkIn,
  checkOut,
  getAttendanceStats,
} as const;
