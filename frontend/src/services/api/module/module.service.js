import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';

export async function getModules() {
  try {
    const response = await apiClient.get(API_ENDPOINTS.modules.base);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getModule(moduleKey) {
  try {
    const response = await apiClient.get(API_ENDPOINTS.modules.byKey(moduleKey));
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const moduleService = {
  getModules,
  getModule,
};
