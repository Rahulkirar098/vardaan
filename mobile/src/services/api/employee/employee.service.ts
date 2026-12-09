import type { ApiMessageResponse } from '../provider';
import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type {
  EmployeeDetailResponse,
  EmployeeListResponse,
  EmployeeStatsResponse,
  EmploymentStatus,
  InvitationListResponse,
  InviteEmployeePayload,
  InviteEmployeeResponse,
  ListEmployeesParams,
  UpdateEmployeePayload,
  UpdateEmployeeResponse,
  UpdateEmployeeStatusResponse,
} from './employee.types';

export async function listEmployees(
  params?: ListEmployeesParams,
): Promise<EmployeeListResponse> {
  try {
    const response = await apiClient.get<EmployeeListResponse>(
      API_ENDPOINTS.hrms.employees.base,
      { params },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getEmployee(id: string): Promise<EmployeeDetailResponse> {
  try {
    const response = await apiClient.get<EmployeeDetailResponse>(
      API_ENDPOINTS.hrms.employees.byId(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getEmployeeStats(): Promise<EmployeeStatsResponse> {
  try {
    const response = await apiClient.get<EmployeeStatsResponse>(
      API_ENDPOINTS.hrms.employees.stats,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function inviteEmployee(
  payload: InviteEmployeePayload,
): Promise<InviteEmployeeResponse> {
  try {
    const response = await apiClient.post<InviteEmployeeResponse>(
      API_ENDPOINTS.hrms.employees.invite,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateEmployee(
  id: string,
  payload: UpdateEmployeePayload,
): Promise<UpdateEmployeeResponse> {
  try {
    const response = await apiClient.patch<UpdateEmployeeResponse>(
      API_ENDPOINTS.hrms.employees.byId(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateEmployeeStatus(
  id: string,
  status: EmploymentStatus,
): Promise<UpdateEmployeeStatusResponse> {
  try {
    const response = await apiClient.patch<UpdateEmployeeStatusResponse>(
      API_ENDPOINTS.hrms.employees.status(id),
      { status },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function listInvitations(): Promise<InvitationListResponse> {
  try {
    const response = await apiClient.get<InvitationListResponse>(
      API_ENDPOINTS.hrms.employees.invitations,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function resendInvitation(
  invitationId: string,
): Promise<ApiMessageResponse> {
  try {
    const response = await apiClient.post<ApiMessageResponse>(
      API_ENDPOINTS.hrms.employees.resendInvitation(invitationId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function cancelInvitation(
  invitationId: string,
): Promise<ApiMessageResponse> {
  try {
    const response = await apiClient.patch<ApiMessageResponse>(
      API_ENDPOINTS.hrms.employees.cancelInvitation(invitationId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const employeeService = {
  listEmployees,
  getEmployee,
  getEmployeeStats,
  inviteEmployee,
  updateEmployee,
  updateEmployeeStatus,
  listInvitations,
  resendInvitation,
  cancelInvitation,
};
