import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';

export async function listWorkforceUsers() {
  try {
    const response = await apiClient.get(API_ENDPOINTS.accessManagement.users);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getUserAccess(userId) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.accessManagement.byId(userId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateUserAccess(userId, payload) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.accessManagement.byId(userId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const accessManagementService = {
  listWorkforceUsers,
  getUserAccess,
  updateUserAccess,
};
