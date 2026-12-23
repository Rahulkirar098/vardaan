import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type {
  UpdateUserAccessPayload,
  UpdateUserAccessResponse,
  WorkforceAccessListResponse,
} from './accessManagement.types';

export async function listWorkforceUsers(): Promise<WorkforceAccessListResponse> {
  try {
    const response = await apiClient.get<WorkforceAccessListResponse>(
      API_ENDPOINTS.accessManagement.users,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getUserAccess(
  userId: string,
): Promise<UpdateUserAccessResponse> {
  try {
    const response = await apiClient.get<UpdateUserAccessResponse>(
      API_ENDPOINTS.accessManagement.byId(userId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateUserAccess(
  userId: string,
  payload: UpdateUserAccessPayload,
): Promise<UpdateUserAccessResponse> {
  try {
    const response = await apiClient.patch<UpdateUserAccessResponse>(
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
