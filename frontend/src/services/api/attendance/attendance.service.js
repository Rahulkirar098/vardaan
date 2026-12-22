import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';

export async function getTodayAttendance(dateStr) {
  try {
    const params =
      typeof dateStr === 'string'
        ? { dateStr }
        : dateStr && typeof dateStr === 'object'
          ? dateStr
          : undefined;
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.attendance.today,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function checkIn(payload = {}) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.attendance.checkIn,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function checkOut(payload = {}) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.attendance.checkOut,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getMyAttendance(params) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.attendance.my,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getHospitalAttendance(params) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.attendance.base,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getAttendanceStats(params) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.attendance.stats,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createRegularization(payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.hrms.attendance.regularization,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getMyRegularizations(params) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.attendance.myRegularizations,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function cancelRegularization(id) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.hrms.attendance.cancelRegularization(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getHospitalRegularizations(params) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hrms.attendance.regularization,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function approveRegularization(id) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.hrms.attendance.approveRegularization(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function rejectRegularization(id, payload = {}) {
  try {
    const response = await apiClient.patch(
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
  getToday: getTodayAttendance,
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
};
