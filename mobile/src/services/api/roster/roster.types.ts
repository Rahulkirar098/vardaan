import type { ApiSuccessResponse } from '../provider';

export type MyRosterTab = 'current' | 'history' | 'all';

export interface MyRosterAssignment {
  id?: string;
  _id?: string;
  rosterId?: string;
  rosterTitle?: string;
  date: string;
  shiftTitle: string;
  startTime: string;
  endTime: string;
  dutyArea: string;
  notes?: string | null;
  isOverride?: boolean;
  employeeName?: string;
}

export type MyRosterResponse = ApiSuccessResponse<MyRosterAssignment[]>;
