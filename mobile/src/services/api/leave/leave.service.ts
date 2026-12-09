import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type { MyLeavesQueryParams, MyLeavesResponse } from './leave.types';

export async function getMyLeaves(
  params?: MyLeavesQueryParams,
): Promise<MyLeavesResponse> {
  try {
    const response = await apiClient.get<MyLeavesResponse>(
      API_ENDPOINTS.hrms.leaves.my,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const leaveService = {
  getMyLeaves,
} as const;
