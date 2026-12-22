import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';

export async function getPositions(params) {
  try {
    const response = await apiClient.get(API_ENDPOINTS.positions.base, {
      params,
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createPosition(payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.positions.base,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updatePosition(id, payload) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.positions.byId(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updatePositionStatus(id, status) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.positions.status(id),
      { status },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const positionService = {
  getPositions,
  createPosition,
  updatePosition,
  updatePositionStatus,
};
