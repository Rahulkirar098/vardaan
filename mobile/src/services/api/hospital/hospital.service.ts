import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type {
  HospitalOverviewParams,
  HospitalOverviewResponse,
  HospitalPayload,
  HospitalResponse,
} from './hospital.types';

export async function getMyHospital(): Promise<HospitalResponse> {
  try {
    const response = await apiClient.get<HospitalResponse>(
      API_ENDPOINTS.hospital.me,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getHospitalOverview(
  params?: HospitalOverviewParams,
): Promise<HospitalOverviewResponse> {
  try {
    const response = params
      ? await apiClient.get<HospitalOverviewResponse>(
          API_ENDPOINTS.hospital.overview,
          { params },
        )
      : await apiClient.get<HospitalOverviewResponse>(
          API_ENDPOINTS.hospital.overview,
        );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createHospital(
  payload: HospitalPayload,
): Promise<HospitalResponse> {
  try {
    const response = await apiClient.post<HospitalResponse>(
      API_ENDPOINTS.hospital.base,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateHospital(
  id: string,
  payload: HospitalPayload,
): Promise<HospitalResponse> {
  try {
    const response = await apiClient.patch<HospitalResponse>(
      API_ENDPOINTS.hospital.byId(id),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const hospitalService = {
  getMyHospital,
  getHospitalOverview,
  createHospital,
  updateHospital,
} as const;
