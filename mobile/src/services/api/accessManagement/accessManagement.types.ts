import type { ApiSuccessResponse } from '../provider';

export interface WorkforceAccessUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: string;
  positionName?: string | null;
  status: string;
  modules: string[];
  permissions: string[];
}

export interface UpdateUserAccessPayload {
  permissions: string[];
  modules: string[];
}

export type WorkforceAccessListResponse = ApiSuccessResponse<
  WorkforceAccessUser[]
>;

export type UpdateUserAccessResponse = ApiSuccessResponse<WorkforceAccessUser>;
