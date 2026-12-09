import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type {
  ApplyLeavePayload,
  HospitalLeavesResponse,
  LeaveActionResponse,
  LeaveBalanceResponse,
  LeaveQueryParams,
  LeaveStatsResponse,
  MyLeavesQueryParams,
  MyLeavesResponse,
  RejectLeavePayload,
} from './leave.types';

export async function applyLeave(
  payload: ApplyLeavePayload,
): Promise<LeaveActionResponse> {
  try {
    const response = await apiClient.post<LeaveActionResponse>(
      API_ENDPOINTS.hrms.leaves.base,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getMyLeaves(
  params?: MyLeavesQueryParams,
): Promise<MyLeavesResponse> {
  try {
    const response = await apiClient.get<MyLeavesResponse>(
      API_ENDPOINTS.hrms.leaves.my,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getLeaveCalendar(
  params?: LeaveQueryParams,
): Promise<HospitalLeavesResponse> {
  try {
    const response = await apiClient.get<HospitalLeavesResponse>(
      API_ENDPOINTS.hrms.leaves.calendar,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getHospitalLeaves(
  params?: LeaveQueryParams,
): Promise<HospitalLeavesResponse> {
  try {
    const response = await apiClient.get<HospitalLeavesResponse>(
      API_ENDPOINTS.hrms.leaves.base,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getLeaveStats(): Promise<LeaveStatsResponse> {
  try {
    const response = await apiClient.get<LeaveStatsResponse>(
      API_ENDPOINTS.hrms.leaves.stats,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getLeaveBalance(
  params?: { employeeId?: string },
): Promise<LeaveBalanceResponse> {
  try {
    const response = await apiClient.get<LeaveBalanceResponse>(
      API_ENDPOINTS.hrms.leaves.balance,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getLeaveById(id: string): Promise<LeaveActionResponse> {
  try {
    const response = await apiClient.get<LeaveActionResponse>(
      API_ENDPOINTS.hrms.leaves.byId(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function approveLeave(id: string): Promise<LeaveActionResponse> {
  try {
    const response = await apiClient.patch<LeaveActionResponse>(
      API_ENDPOINTS.hrms.leaves.approve(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function rejectLeave(
  id: string,
  payload: RejectLeavePayload,
): Promise<LeaveActionResponse> {
  try {
    const response = await apiClient.patch<LeaveActionResponse>(
      API_ENDPOINTS.hrms.leaves.reject(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function cancelLeave(id: string): Promise<LeaveActionResponse> {
  try {
    const response = await apiClient.patch<LeaveActionResponse>(
      API_ENDPOINTS.hrms.leaves.cancel(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const leaveService = {
  applyLeave,
  getMyLeaves,
  getLeaveCalendar,
  getHospitalLeaves,
  getLeaveStats,
  getLeaveBalance,
  getLeaveById,
  approveLeave,
  rejectLeave,
  cancelLeave,
} as const;
