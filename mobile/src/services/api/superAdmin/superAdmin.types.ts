import type {
  ApiPaginationMeta,
  ApiSuccessResponse,
} from '../provider';
import type { AuthUserRole } from '../auth';

export interface SuperAdminHospitalAdmin {
  id?: string;
  _id?: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: AuthUserRole;
  status?: string | null;
}

export interface SuperAdminHospitalContact {
  phone?: string | null;
  email?: string | null;
  website?: string | null;
}

export interface SuperAdminHospitalAddress {
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  pincode?: string | null;
}

export interface SuperAdminHospitalRecord {
  id?: string;
  _id?: string;
  name: string;
  code?: string | null;
  registrationNumber?: string | null;
  timezone?: string | null;
  status?: string | null;
  contact?: SuperAdminHospitalContact | null;
  address?: SuperAdminHospitalAddress | null;
  createdBy?: SuperAdminHospitalAdmin | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface GetSuperAdminHospitalsParams {
  page?: number;
  limit?: number;
}

export interface GetSuperAdminHospitalsResponse
  extends ApiSuccessResponse<SuperAdminHospitalRecord[]> {
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
  pagination?: ApiPaginationMeta;
}

export type GetSuperAdminHospitalByIdResponse =
  ApiSuccessResponse<SuperAdminHospitalRecord>;
