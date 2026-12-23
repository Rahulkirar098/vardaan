import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';

export async function applyLeave(payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.leaves.base,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getMyLeaves(params) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.leaves.my,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getLeaveCalendar(params) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.leaves.calendar,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getHospitalLeaves(params) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.leaves.base,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getLeaveStats(params) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.leaves.stats,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getLeaveById(id) {
  try {
    const response = await apiClient.get(API_ENDPOINTS.hrms.leaves.byId(id));
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function approveLeave(id) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.hrms.leaves.approve(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function rejectLeave(id, payload) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.hrms.leaves.reject(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function cancelLeave(id) {
  try {
    const response = await apiClient.patch(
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
  getLeaveById,
  approveLeave,
  rejectLeave,
  cancelLeave,
};
