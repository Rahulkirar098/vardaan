import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type { MyRosterResponse, MyRosterTab } from './roster.types';

export async function getMyRoster(
  tab?: MyRosterTab,
): Promise<MyRosterResponse> {
  try {
    const response = await apiClient.get<MyRosterResponse>(
      API_ENDPOINTS.hrms.roster.myRoster,
      tab ? { params: { tab } } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const rosterService = {
  getMyRoster,
} as const;
