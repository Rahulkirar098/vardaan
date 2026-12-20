import type { ApiSuccessResponse } from '../provider';

export type PositionStatus = 'active' | 'inactive' | string;

export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export interface DayScheduleConfig {
  workingDay: boolean;
  startTime: string | null;
  endTime: string | null;
}

export type WorkSchedule = Record<DayOfWeek, DayScheduleConfig | boolean>;

export interface PositionRecord {
  _id: string;
  id?: string;
  hospitalId?: string;
  name: string;
  status?: PositionStatus;
  rosterEligible?: boolean;
  defaultModules?: string[];
  workSchedule?: Partial<WorkSchedule> | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface GetPositionsParams {
  status?: PositionStatus;
}

export interface PositionPayload {
  name: string;
  defaultModules?: string[];
  rosterEligible: boolean;
  workSchedule?: WorkSchedule | null;
}

export type PositionsListResponse = ApiSuccessResponse<PositionRecord[]>;
export type PositionResponse = ApiSuccessResponse<PositionRecord>;
