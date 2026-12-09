import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type {
  GetPositionsParams,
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

export const positionService = {
  getPositions,
};
