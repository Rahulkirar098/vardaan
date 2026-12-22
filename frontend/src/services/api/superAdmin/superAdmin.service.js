import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';

export async function getHospitals() {
  try {
    const response = await apiClient.get(API_ENDPOINTS.superAdmin.hospitals);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getHospitalById(id) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.superAdmin.hospitalById(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const superAdminService = {
  getHospitals,
  getHospitalById,
};
