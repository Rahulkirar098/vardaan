import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';

export async function getMyHospital() {
  try {
    const response = await apiClient.get(API_ENDPOINTS.hospital.me);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getHospitalOverview(params) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.hospital.overview,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createHospital(payload) {
  try {
    const response = await apiClient.post(API_ENDPOINTS.hospital.base, payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateHospital(id, payload) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.hospital.byId(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const hospitalService = {
  getMyHospital,
  getHospitalOverview,
  createHospital,
  updateHospital,
};
