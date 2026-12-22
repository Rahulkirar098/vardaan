import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type {
  GetSuperAdminHospitalByIdResponse,
  GetSuperAdminHospitalsParams,
  GetSuperAdminHospitalsResponse,
} from './superAdmin.types';

export async function getSuperAdminHospitals(
  params?: GetSuperAdminHospitalsParams,
): Promise<GetSuperAdminHospitalsResponse> {
  try {
    const response = await apiClient.get<GetSuperAdminHospitalsResponse>(
      API_ENDPOINTS.superAdmin.hospitals,
      params ? { params } : undefined,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getSuperAdminHospitalById(
  id: string,
): Promise<GetSuperAdminHospitalByIdResponse> {
  try {
    const response = await apiClient.get<GetSuperAdminHospitalByIdResponse>(
      API_ENDPOINTS.superAdmin.hospitalById(id),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const superAdminService = {
  getHospitals: getSuperAdminHospitals,
  getHospitalById: getSuperAdminHospitalById,
} as const;
