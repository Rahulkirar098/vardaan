import type { ApiSuccessResponse } from '../provider';

export type PositionStatus = 'active' | 'inactive' | string;

export interface PositionRecord {
  _id: string;
  id?: string;
  hospitalId?: string;
  name: string;
  status?: PositionStatus;
  rosterEligible?: boolean;
  defaultModules?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface GetPositionsParams {
  status?: PositionStatus;
}

export type PositionsListResponse = ApiSuccessResponse<PositionRecord[]>;
