import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';

export async function listEmployees(params) {
  try {
    const response = await apiClient.get(API_ENDPOINTS.hrms.employees.base, {
      params,
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getEmployee(id) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.employees.byId(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getEmployeeStats() {
  try {
    const response = await apiClient.get(API_ENDPOINTS.hrms.employees.stats);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function inviteEmployee(payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.employees.invite,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateEmployee(id, payload) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.hrms.employees.byId(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateEmployeeStatus(id, status) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.hrms.employees.status(id),
      { status },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function listInvitations() {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.employees.invitations,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function resendInvitation(invitationId) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.employees.resendInvitation(invitationId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function cancelInvitation(invitationId) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.hrms.employees.cancelInvitation(invitationId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getInvitationByToken(token) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.employees.invitationByToken(token),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function acceptInvitation(token, password) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.employees.acceptInvitation(token),
      { password },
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
  getInvitationByToken,
  acceptInvitation,
};
