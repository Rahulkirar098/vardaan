import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type {
  GetPositionsParams,
  PositionPayload,
  PositionResponse,
  PositionStatus,
  PositionsListResponse,
} from './position.types';

export async function getPositions(
  params?: GetPositionsParams,
): Promise<PositionsListResponse> {
  try {
    const response = await apiClient.get<PositionsListResponse>(
      API_ENDPOINTS.positions.base,
      { params },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createPosition(
  payload: PositionPayload,
): Promise<PositionResponse> {
  try {
    const response = await apiClient.post<PositionResponse>(
      API_ENDPOINTS.positions.base,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updatePosition(
  id: string,
  payload: PositionPayload,
): Promise<PositionResponse> {
  try {
    const response = await apiClient.patch<PositionResponse>(
      API_ENDPOINTS.positions.byId(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updatePositionStatus(
  id: string,
  status: PositionStatus,
): Promise<PositionResponse> {
  try {
    const response = await apiClient.patch<PositionResponse>(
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
