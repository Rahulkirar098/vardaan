import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';
import type {
  DeactivateStructureResponse,
  FloorDetailResponse,
  FloorPayload,
  FloorsListResponse,
  RoomDetailResponse,
  RoomPayload,
  RoomsListResponse,
} from './structure.types';

export async function getFloors(
  hospitalId: string,
): Promise<FloorsListResponse> {
  try {
    const response = await apiClient.get<FloorsListResponse>(
      API_ENDPOINTS.structure.floors(hospitalId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getFloor(
  hospitalId: string,
  floorId: string,
): Promise<FloorDetailResponse> {
  try {
    const response = await apiClient.get<FloorDetailResponse>(
      API_ENDPOINTS.structure.floorById(hospitalId, floorId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createFloor(
  hospitalId: string,
  payload: FloorPayload,
): Promise<FloorDetailResponse> {
  try {
    const response = await apiClient.post<FloorDetailResponse>(
      API_ENDPOINTS.structure.floors(hospitalId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateFloor(
  hospitalId: string,
  floorId: string,
  payload: FloorPayload,
): Promise<FloorDetailResponse> {
  try {
    const response = await apiClient.patch<FloorDetailResponse>(
      API_ENDPOINTS.structure.floorById(hospitalId, floorId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deactivateFloor(
  hospitalId: string,
  floorId: string,
): Promise<DeactivateStructureResponse> {
  try {
    const response = await apiClient.delete<DeactivateStructureResponse>(
      API_ENDPOINTS.structure.floorById(hospitalId, floorId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getRooms(
  hospitalId: string,
  floorId: string,
): Promise<RoomsListResponse> {
  try {
    const response = await apiClient.get<RoomsListResponse>(
      API_ENDPOINTS.structure.rooms(hospitalId, floorId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getRoom(
  hospitalId: string,
  floorId: string,
  roomId: string,
): Promise<RoomDetailResponse> {
  try {
    const response = await apiClient.get<RoomDetailResponse>(
      API_ENDPOINTS.structure.roomById(hospitalId, floorId, roomId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createRoom(
  hospitalId: string,
  floorId: string,
  payload: RoomPayload,
): Promise<RoomDetailResponse> {
  try {
    const response = await apiClient.post<RoomDetailResponse>(
      API_ENDPOINTS.structure.rooms(hospitalId, floorId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateRoom(
  hospitalId: string,
  floorId: string,
  roomId: string,
  payload: RoomPayload,
): Promise<RoomDetailResponse> {
  try {
    const response = await apiClient.patch<RoomDetailResponse>(
      API_ENDPOINTS.structure.roomById(hospitalId, floorId, roomId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deactivateRoom(
  hospitalId: string,
  floorId: string,
  roomId: string,
): Promise<DeactivateStructureResponse> {
  try {
    const response = await apiClient.delete<DeactivateStructureResponse>(
      API_ENDPOINTS.structure.roomById(hospitalId, floorId, roomId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const structureService = {
  getFloors,
  getFloor,
  createFloor,
  updateFloor,
  deactivateFloor,
  getRooms,
  getRoom,
  createRoom,
  updateRoom,
  deactivateRoom,
};
