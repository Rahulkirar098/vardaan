import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';

export async function getFloors(hospitalId) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.structure.floors(hospitalId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getFloor(hospitalId, floorId) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.structure.floorById(hospitalId, floorId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createFloor(hospitalId, payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.structure.floors(hospitalId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateFloor(hospitalId, floorId, payload) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.structure.floorById(hospitalId, floorId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deactivateFloor(hospitalId, floorId) {
  try {
    const response = await apiClient.delete(
      API_ENDPOINTS.structure.floorById(hospitalId, floorId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getRooms(hospitalId, floorId) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.structure.rooms(hospitalId, floorId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getRoom(hospitalId, floorId, roomId) {
  try {
    const response = await apiClient.get(
      API_ENDPOINTS.structure.roomById(hospitalId, floorId, roomId),
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function createRoom(hospitalId, floorId, payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.structure.rooms(hospitalId, floorId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateRoom(hospitalId, floorId, roomId, payload) {
  try {
    const response = await apiClient.patch(
      API_ENDPOINTS.structure.roomById(hospitalId, floorId, roomId),
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function deactivateRoom(hospitalId, floorId, roomId) {
  try {
    const response = await apiClient.delete(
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
