import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type {
  AttendanceStatsParams,
  AttendanceStatsResponse,
  CheckInOutRequest,
  CheckInOutResponse,
  CreateRegularizationRequest,
  HospitalAttendanceQueryParams,
  HospitalAttendanceResponse,
  HospitalRegularizationsQueryParams,
  HospitalRegularizationsResponse,
  MyAttendanceQueryParams,
  MyAttendanceResponse,
  MyRegularizationsQueryParams,
  MyRegularizationsResponse,
  RegularizationActionResponse,
  RejectRegularizationRequest,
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

export async function getMyAttendance(
  params?: MyAttendanceQueryParams,
): Promise<MyAttendanceResponse> {
  try {
    const response = await apiClient.get<MyAttendanceResponse>(
      API_ENDPOINTS.hrms.attendance.my,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getHospitalAttendance(
  params?: HospitalAttendanceQueryParams,
): Promise<HospitalAttendanceResponse> {
  try {
    const response = await apiClient.get<HospitalAttendanceResponse>(
      API_ENDPOINTS.hrms.attendance.base,
      params ? { params } : undefined,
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

export async function createRegularization(
  payload: CreateRegularizationRequest,
): Promise<RegularizationActionResponse> {
  try {
    const response = await apiClient.post<RegularizationActionResponse>(
      API_ENDPOINTS.hrms.attendance.regularization,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getMyRegularizations(
  params?: MyRegularizationsQueryParams,
): Promise<MyRegularizationsResponse> {
  try {
    const response = await apiClient.get<MyRegularizationsResponse>(
      API_ENDPOINTS.hrms.attendance.myRegularizations,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function cancelRegularization(
  id: string,
): Promise<RegularizationActionResponse> {
  try {
    const response = await apiClient.patch<RegularizationActionResponse>(
      API_ENDPOINTS.hrms.attendance.cancelRegularization(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getHospitalRegularizations(
  params?: HospitalRegularizationsQueryParams,
): Promise<HospitalRegularizationsResponse> {
  try {
    const response = await apiClient.get<HospitalRegularizationsResponse>(
      API_ENDPOINTS.hrms.attendance.regularization,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function approveRegularization(
  id: string,
): Promise<RegularizationActionResponse> {
  try {
    const response = await apiClient.patch<RegularizationActionResponse>(
      API_ENDPOINTS.hrms.attendance.approveRegularization(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function rejectRegularization(
  id: string,
  payload: RejectRegularizationRequest = {},
): Promise<RegularizationActionResponse> {
  try {
    const response = await apiClient.patch<RegularizationActionResponse>(
      API_ENDPOINTS.hrms.attendance.rejectRegularization(id),
      payload,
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
  getMyAttendance,
  getHospitalAttendance,
  getAttendanceStats,
  createRegularization,
  getMyRegularizations,
  cancelRegularization,
  getHospitalRegularizations,
  approveRegularization,
  rejectRegularization,
} as const;
