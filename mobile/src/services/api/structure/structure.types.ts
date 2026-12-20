import type { ApiMessageResponse, ApiSuccessResponse } from '../provider';

export interface FloorRecord {
  _id: string;
  id?: string;
  hospitalId?: string;
  name: string;
  floorNumber: number;
  code?: string | null;
  description?: string | null;
  status?: 'active' | 'inactive' | string;
  isActive?: boolean;
  roomCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface RoomRecord {
  _id: string;
  id?: string;
  hospitalId?: string;
  floorId?: string;
  name: string;
  code?: string | null;
  description?: string | null;
  status?: 'active' | 'inactive' | string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface FloorPayload {
  name: string;
  floorNumber: number;
  code?: string | null;
  description?: string | null;
}

export interface RoomPayload {
  name: string;
  code?: string | null;
  description?: string | null;
}

export type FloorsListResponse = ApiSuccessResponse<FloorRecord[]>;
export type FloorDetailResponse = ApiSuccessResponse<FloorRecord>;
export type RoomsListResponse = ApiSuccessResponse<RoomRecord[]>;
export type RoomDetailResponse = ApiSuccessResponse<RoomRecord>;
export type DeactivateStructureResponse = ApiMessageResponse;
