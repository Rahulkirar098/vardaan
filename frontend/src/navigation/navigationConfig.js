import {
  AboutUs,
  AcceptInvitation,
  DeleteAccount,
  ForgotPassword,
  Landing,
  Login,
  PrivacyPolicy,
  Register,
  ResetPassword,
  TermsPolicy,
} from '../pages/auth';
import AccessManagementPage from '../pages/main/accessManagement';
import AttendancePage from '../pages/main/attendance';
import EmployeesPage from '../pages/main/employees';
import Hospital from '../pages/main/hospital';
import LeaveManagementPage from '../pages/main/leave';
import PositionsPage from '../pages/main/positions';
import RosterManagementPage from '../pages/main/roster';
import StructurePage from '../pages/main/structure';
import Profile from '../pages/main/profile';
import SuperAdminDashboard from '../pages/main/superAdmin/SuperAdminDashboard';
import HospitalDetails from '../pages/main/superAdmin/SuperAdminHospitalDetails';
import Hospitals from '../pages/main/superAdmin/SuperAdminHospitals';
import { PERMISSIONS } from '../utils/permissions';
import { DashboardRoute } from './guards';
import { routes } from './routes';

export {
  getRoleDisplayName,
  getSidebarSectionsForRole,
  NAVIGATION_ITEMS,
  PAGE_META,
  SECTION_ORDER,
  SUPER_ADMIN_NAVIGATION_ITEMS,
} from './menuConfig';

export const publicNavigation = [
  { path: routes.public.landing, component: Landing },
  { path: routes.public.about, component: AboutUs },
  { path: routes.public.invite, component: AcceptInvitation },
  { path: routes.public.deleteAccount, component: DeleteAccount },
  { path: routes.public.privacy, component: PrivacyPolicy },
  { path: routes.public.terms, component: TermsPolicy },
];

export const authNavigation = [
  { path: routes.authentication.login, component: Login },
  { path: routes.authentication.register, component: Register },
  { path: routes.authentication.forgotPassword, component: ForgotPassword },
  { path: routes.authentication.resetPassword, component: ResetPassword },
];

export const drawerNavigation = [
  {
    path: routes.main.overview,
    component: DashboardRoute,
    guard: { allowedRoles: ['admin', 'employee', 'super_admin'] },
  },
  {
    path: routes.main.hospital,
    component: Hospital,
    guard: {
      allowedRoles: ['admin', 'employee'],
      requiredPermission: PERMISSIONS.HOSPITAL_VIEW,
    },
  },
  {
    path: routes.main.structure,
    component: StructurePage,
    guard: {
      allowedRoles: ['admin', 'super_admin', 'employee'],
      requiredPermission: PERMISSIONS.STRUCTURE_VIEW,
    },
  },
  {
    path: routes.main.structureFloor,
    component: StructurePage,
    guard: {
      allowedRoles: ['admin', 'super_admin', 'employee'],
      requiredPermission: PERMISSIONS.STRUCTURE_VIEW,
    },
  },
  {
    path: routes.main.positions,
    component: PositionsPage,
    guard: {
      allowedRoles: ['admin', 'employee'],
      requiredPermission: PERMISSIONS.POSITION_VIEW,
    },
  },
  {
    path: routes.main.employees,
    component: EmployeesPage,
    guard: {
      allowedRoles: ['admin', 'employee'],
      requiredModule: 'hrms',
      requiredPermission: PERMISSIONS.EMPLOYEE_VIEW,
    },
  },
  {
    path: routes.main.attendance,
    component: AttendancePage,
    guard: {
      allowedRoles: ['admin', 'employee'],
      requiredModule: 'hrms',
      requiredAnyPermission: [
        PERMISSIONS.ATTENDANCE_VIEW_OWN,
        PERMISSIONS.ATTENDANCE_VIEW,
        PERMISSIONS.ATTENDANCE_MANAGE,
      ],
    },
  },
  {
    path: routes.main.leave,
    component: LeaveManagementPage,
    guard: {
      allowedRoles: ['admin', 'employee'],
      requiredModule: 'hrms',
      requiredAnyPermission: [
        PERMISSIONS.LEAVE_APPLY,
        PERMISSIONS.LEAVE_VIEW_OWN,
        PERMISSIONS.LEAVE_CANCEL_OWN,
        PERMISSIONS.LEAVE_VIEW_WORKFORCE,
        PERMISSIONS.LEAVE_VIEW,
        PERMISSIONS.LEAVE_APPROVE,
        PERMISSIONS.LEAVE_REJECT,
        PERMISSIONS.LEAVE_MANAGE,
      ],
    },
  },
  {
    path: routes.main.roster,
    component: RosterManagementPage,
    guard: {
      allowedRoles: ['admin', 'employee'],
      requiredModule: 'hrms',
      requiredAnyPermission: [
        PERMISSIONS.ROSTER_VIEW_OWN,
        PERMISSIONS.ROSTER_VIEW,
        PERMISSIONS.ROSTER_MANAGE,
      ],
    },
  },
  {
    path: routes.main.accessManagement,
    component: AccessManagementPage,
    guard: {
      allowedRoles: ['admin', 'employee'],
      requiredPermission: PERMISSIONS.ACCESS_VIEW,
    },
  },
  {
    path: routes.main.profile,
    component: Profile,
    guard: { allowedRoles: ['admin', 'super_admin', 'employee'] },
  },
  {
    path: routes.main.superAdminDashboard,
    component: SuperAdminDashboard,
    guard: { allowedRoles: ['super_admin'] },
  },
  {
    path: routes.main.superAdminHospitals,
    component: Hospitals,
    guard: { allowedRoles: ['super_admin'] },
  },
  {
    path: routes.main.superAdminHospitalDetails,
    component: HospitalDetails,
    guard: { allowedRoles: ['super_admin'] },
  },
];
