import type { ApiSuccessResponse } from '../provider';

export interface HospitalContact {
  phone?: string | null;
  email?: string | null;
  website?: string | null;
}

export interface HospitalAddress {
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;
}

export interface HospitalCreator {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

export interface HospitalRecord {
  _id?: string;
  id?: string;
  name: string;
  code: string;
  registrationNumber?: string | null;
  timezone?: string | null;
  contact?: HospitalContact;
  address?: HospitalAddress;
  logo?: string | null;
  status?: 'active' | 'inactive' | string;
  createdBy?: HospitalCreator | string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface HospitalOverviewParams {
  month?: number;
  year?: number;
}

export interface HospitalOverviewStats {
  totalEmployees?: number;
  employeeCount?: number;
  activeEmployees?: number;
  hrCount?: number;
  pendingLeaves?: number;
  todayAttendance?: number;
  todayRosterAssigned?: number;
  pendingRegularizations?: number;
  pendingInvitationCount?: number;
  monthlyAttendance?: number;
  monthlyRosterAssigned?: number;
  monthlyPendingLeaves?: number;
  monthlyPendingRegularizations?: number;
}

export interface HospitalOverviewData {
  hospital: HospitalRecord | null;
  period?: { month: number; year: number };
  stats: HospitalOverviewStats;
}

export interface HospitalPayload {
  name: string;
  code: string;
  registrationNumber?: string | null;
  timezone: string;
  contact?: HospitalContact;
  address?: HospitalAddress;
}

export type HospitalResponse = ApiSuccessResponse<HospitalRecord>;
export type HospitalOverviewResponse = ApiSuccessResponse<HospitalOverviewData>;
