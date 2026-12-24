import type {
  AuthUserRole,
  AuthUserStatus,
} from '../../services/api/auth/auth.types';

export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated';

export type User = {
  id: string;
  name?: string;
  email?: string;
  phone?: string | null;
  gender?: string | null;
  aadharNumber?: string | null;
  registrationNumber?: string | null;
  address?: string | null;
  role?: AuthUserRole;
  hospitalId?: string | null;
  hospitalName?: string | null;
  hospitalLocation?: string | null;
  employeeId?: string | null;
  employeeCode?: string | null;
  dateOfJoining?: string | null;
  positionName?: string | null;
  status?: AuthUserStatus;
  permissions?: string[];
  modules?: string[];
};

export type AuthState = {
  status: AuthStatus;
  user: User | null;
  accessToken: string | null;
};
