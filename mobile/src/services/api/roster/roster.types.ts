import type { ApiMessageResponse, ApiSuccessResponse } from '../provider';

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

export type RosterStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | string;

export interface RosterColumn {
  id: string;
  _id?: string;
  title: string;
  startTime: string;
  endTime: string;
  order?: number;
}

export interface RosterDutyArea {
  id: string;
  _id?: string;
  name: string;
  order?: number;
}

export interface RosterEmployeeRef {
  _id: string;
  id?: string;
  employeeId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string | null;
  positionId?: {
    _id?: string;
    name?: string;
  } | null;
  userId?: {
    _id?: string;
    id?: string;
    name?: string;
    email?: string;
    role?: string;
    status?: string;
    permissions?: string[];
  } | null;
}

export interface RosterAssignmentRecord {
  _id: string;
  id?: string;
  date: string;
  columnId: string;
  shiftTitle: string;
  startTime: string;
  endTime: string;
  dutyArea: string;
  notes?: string | null;
  isOverride?: boolean;
  employeeId?: RosterEmployeeRef | string | null;
  employeeName?: string;
}

export interface RosterUserRef {
  _id: string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

export interface RosterComment {
  _id: string;
  id?: string;
  userId?: RosterUserRef | string | null;
  authorId?: RosterUserRef | string | null;
  authorName?: string;
  comment: string;
  resolved?: boolean;
  resolvedBy?: RosterUserRef | string | null;
  status?: 'OPEN' | 'RESOLVED' | string;
  createdAt?: string;
  resolvedAt?: string;
}

export interface RosterRecord {
  _id: string;
  id?: string;
  hospitalId?: string;
  title: string;
  startDate: string;
  endDate: string;
  status: RosterStatus;
  templateId?: string | null;
  columns: RosterColumn[];
  dutyAreas: RosterDutyArea[];
  assignments?: RosterAssignmentRecord[];
  assignmentCount?: number;
  sharedWith?: (RosterUserRef | string)[];
  comments?: RosterComment[];
  createdBy?: RosterUserRef | string | null;
  publishedAt?: string | null;
  isHistorical?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RosterTemplateRecord {
  _id: string;
  id?: string;
  name: string;
  description?: string;
  columns: RosterColumn[];
  dutyAreas: RosterDutyArea[];
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RosterMatrixTemplateAssignment {
  employeeId: RosterEmployeeRef | string;
  columnId: string;
  dutyAreaId: string;
  notes?: string | null;
}

export interface RosterMatrixTemplateRecord {
  _id: string;
  id?: string;
  name: string;
  description?: string;
  rosterTemplateId: string | { _id: string; name?: string };
  rosterTemplateName?: string;
  columns: RosterColumn[];
  dutyAreas: RosterDutyArea[];
  assignments: RosterMatrixTemplateAssignment[];
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DuplicateRosterPayload {
  title?: string;
  startDate: string;
  endDate: string;
  includeAssignments?: boolean;
}

export interface CreateRosterPayload {
  title: string;
  startDate: string;
  endDate: string;
  templateId?: string;
  matrixTemplateId?: string;
  columns: RosterColumn[];
  dutyAreas: RosterDutyArea[];
}

export type UpdateRosterPayload = Partial<CreateRosterPayload>;

export interface CreateRosterTemplatePayload {
  name: string;
  description?: string;
  columns: RosterColumn[];
  dutyAreas: RosterDutyArea[];
  isActive?: boolean;
}

export type UpdateRosterTemplatePayload = Partial<CreateRosterTemplatePayload>;

export interface MatrixTemplateAssignmentPayload {
  employeeId: string;
  columnId: string;
  dutyAreaId: string;
  notes?: string;
}

export interface CreateMatrixTemplatePayload {
  name: string;
  description?: string;
  rosterTemplateId: string;
  assignments: MatrixTemplateAssignmentPayload[];
}

export type UpdateMatrixTemplatePayload = Partial<CreateMatrixTemplatePayload> & {
  isActive?: boolean;
};

export interface AddRosterAssignmentPayload {
  employeeId: string;
  date: string;
  columnId: string;
  shiftTitle: string;
  startTime: string;
  endTime: string;
  dutyArea: string;
  notes?: string | null;
  overwriteConflicts?: boolean;
}

export interface AddBulkRangeAssignmentPayload {
  employeeId: string;
  startDate: string;
  endDate: string;
  dates?: string[];
  shiftColumnIds: string[];
  dutyArea: string;
  notes?: string | null;
  overwriteConflicts?: boolean;
  allOrNothing?: boolean;
}

export interface UpdateRosterAssignmentPayload {
  employeeId?: string;
  date?: string;
  columnId?: string;
  shiftTitle?: string;
  startTime?: string;
  endTime?: string;
  dutyArea?: string;
  notes?: string | null;
  overwriteConflicts?: boolean;
}

export type RemovalScope =
  | 'THIS_DATE'
  | 'FROM_DATE_TO_ROSTER_END'
  | 'ALL_APPLICABLE_DATES';

export interface ConflictAssignmentInfo {
  date: string;
  shiftTitle?: string;
  conflictingShiftTitle?: string;
  conflictingTimes?: string;
  dutyArea?: string;
  rosterTitle?: string;
  startTime?: string;
  endTime?: string;
  reason?: string;
}

export type RosterListResponse = ApiSuccessResponse<RosterRecord[]>;
export type RosterDetailResponse = ApiSuccessResponse<RosterRecord>;
export type RosterTemplateListResponse = ApiSuccessResponse<RosterTemplateRecord[]>;
export type RosterTemplateDetailResponse = ApiSuccessResponse<RosterTemplateRecord>;
export type MatrixTemplateListResponse = ApiSuccessResponse<
  RosterMatrixTemplateRecord[]
>;
export type MatrixTemplateDetailResponse = ApiSuccessResponse<
  RosterMatrixTemplateRecord
>;
export type RosterMutationResponse = ApiSuccessResponse<unknown>;
export type RosterActionMessageResponse = ApiMessageResponse;
