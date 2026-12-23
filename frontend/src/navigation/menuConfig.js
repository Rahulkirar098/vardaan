import {
  AccessTimeRounded,
  AccountCircleRounded,
  BadgeRounded,
  BusinessCenterRounded,
  DashboardRounded,
  EventNoteRounded,
  LayersRounded,
  LocalHospitalRounded,
  ScheduleRounded,
  VpnKeyRounded,
} from '@mui/icons-material';
import { hasPermission, PERMISSIONS } from '../utils/permissions';
import { routes } from './routes';

export const SECTION_ORDER = [
  'MAIN',
  'HOSPITAL',
  'WORKFORCE',
  'ACCESS',
  'ACCOUNT',
];

export const NAVIGATION_ITEMS = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    section: 'MAIN',
    path: routes.main.overview,
    icon: DashboardRounded,
    allowedRoles: ['admin', 'employee'],
  },
  {
    key: 'hospital',
    label: 'Hospital',
    section: 'HOSPITAL',
    path: routes.main.hospital,
    icon: LocalHospitalRounded,
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.HOSPITAL_VIEW,
  },
  {
    key: 'structure',
    label: 'Hospital Structure',
    section: 'HOSPITAL',
    path: routes.main.structure,
    icon: LayersRounded,
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.STRUCTURE_VIEW,
  },
  {
    key: 'positions',
    label: 'Positions',
    section: 'HOSPITAL',
    path: routes.main.positions,
    icon: BusinessCenterRounded,
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.POSITION_VIEW,
  },
  {
    key: 'employees',
    label: 'Employees',
    section: 'WORKFORCE',
    path: routes.main.employees,
    icon: BadgeRounded,
    allowedRoles: ['admin', 'employee'],
    requiredModule: 'hrms',
    requiredPermission: PERMISSIONS.EMPLOYEE_VIEW,
  },
  {
    key: 'attendance',
    label: 'Attendance',
    section: 'WORKFORCE',
    path: routes.main.attendance,
    icon: AccessTimeRounded,
    allowedRoles: ['admin', 'employee'],
    requiredModule: 'hrms',
    requiredAnyPermission: [
      PERMISSIONS.ATTENDANCE_VIEW_OWN,
      PERMISSIONS.ATTENDANCE_VIEW,
      PERMISSIONS.ATTENDANCE_MANAGE,
    ],
  },
  {
    key: 'leaves',
    label: 'Leave Management',
    section: 'WORKFORCE',
    path: routes.main.leave,
    icon: EventNoteRounded,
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
  {
    key: 'roster',
    label: 'Roster',
    section: 'WORKFORCE',
    path: routes.main.roster,
    icon: ScheduleRounded,
    allowedRoles: ['admin', 'employee'],
    requiredModule: 'hrms',
    requiredAnyPermission: [
      PERMISSIONS.ROSTER_VIEW_OWN,
      PERMISSIONS.ROSTER_VIEW,
      PERMISSIONS.ROSTER_MANAGE,
    ],
  },
  {
    key: 'access-management',
    label: 'Access Management',
    section: 'ACCESS',
    path: routes.main.accessManagement,
    icon: VpnKeyRounded,
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.ACCESS_VIEW,
  },
  {
    key: 'profile',
    label: 'My Profile',
    section: 'ACCOUNT',
    path: routes.main.profile,
    icon: AccountCircleRounded,
    allowedRoles: ['admin', 'super_admin', 'employee'],
  },
];

export const SUPER_ADMIN_NAVIGATION_ITEMS = [
  {
    label: 'Dashboard',
    section: 'MAIN',
    path: routes.main.superAdminDashboard,
    icon: DashboardRounded,
  },
  {
    label: 'Hospitals',
    section: 'HOSPITAL',
    path: routes.main.superAdminHospitals,
    icon: LocalHospitalRounded,
  },
  {
    label: 'My Profile',
    section: 'ACCOUNT',
    path: routes.main.profile,
    icon: AccountCircleRounded,
  },
];

export const getRoleDisplayName = (role) => {
  const labels = {
    super_admin: 'Super Administrator',
    admin: 'Administrator',
    employee: 'Employee',
  };

  return labels[role] || 'User';
};

const groupItemsIntoSections = (items) => {
  const map = {};
  items.forEach((item) => {
    const sec = item.section || 'MAIN';
    if (!map[sec]) map[sec] = [];
    map[sec].push(item);
  });

  const sections = [];
  SECTION_ORDER.forEach((sec) => {
    if (map[sec] && map[sec].length > 0) {
      sections.push({ title: sec, items: map[sec] });
    }
  });

  Object.keys(map).forEach((sec) => {
    if (!SECTION_ORDER.includes(sec) && map[sec].length > 0) {
      sections.push({ title: sec, items: map[sec] });
    }
  });

  return sections;
};

export const getSidebarSectionsForRole = (
  role,
  userPermissions,
  userModules,
) => {
  if (role === 'super_admin') {
    return groupItemsIntoSections(SUPER_ADMIN_NAVIGATION_ITEMS);
  }

  if (role === 'admin') {
    const items = NAVIGATION_ITEMS.filter((item) => {
      if (item.allowedRoles && !item.allowedRoles.includes('admin')) {
        return false;
      }
      return true;
    });
    return groupItemsIntoSections(items);
  }

  if (role === 'employee') {
    let effectiveModules = userModules;
    if (!effectiveModules) {
      try {
        const stored = localStorage.getItem('modules');
        effectiveModules = stored ? JSON.parse(stored) : ['core'];
      } catch {
        effectiveModules = ['core'];
      }
    }

    const items = NAVIGATION_ITEMS.filter((item) => {
      if (item.allowedRoles && !item.allowedRoles.includes('employee')) {
        return false;
      }

      if (
        item.requiredModule &&
        (!Array.isArray(effectiveModules) ||
          !effectiveModules.includes(item.requiredModule))
      ) {
        return false;
      }

      if (
        item.requiredPermission &&
        !hasPermission(item.requiredPermission, role, userPermissions)
      ) {
        return false;
      }

      if (
        item.requiredAnyPermission &&
        Array.isArray(item.requiredAnyPermission)
      ) {
        const hasAny = item.requiredAnyPermission.some((perm) =>
          hasPermission(perm, role, userPermissions),
        );
        if (!hasAny) {
          return false;
        }
      }

      return true;
    });

    return groupItemsIntoSections(items);
  }

  return [];
};

export const PAGE_META = [
  { test: (path) => path === routes.main.overview, title: 'Dashboard', breadcrumb: 'Workspace' },
  { test: (path) => path === routes.main.hospital, title: 'Hospital', breadcrumb: 'Workspace' },
  { test: (path) => path === routes.main.positions, title: 'Positions', breadcrumb: 'Workspace' },
  { test: (path) => path === routes.main.employees, title: 'Employees', breadcrumb: 'Workspace' },
  { test: (path) => path.startsWith(routes.main.attendance), title: 'Attendance', breadcrumb: 'Workspace' },
  { test: (path) => path === routes.main.leave, title: 'Leave Management', breadcrumb: 'Workspace' },
  { test: (path) => path.startsWith(routes.main.roster), title: 'Roster Management', breadcrumb: 'Workspace' },
  { test: (path) => path === routes.main.accessManagement, title: 'Access Management', breadcrumb: 'Workspace' },
  { test: (path) => path === routes.main.structure, title: 'Hospital Structure', breadcrumb: 'Workspace' },
  { test: (path) => path.startsWith(`${routes.main.structure}/`), title: 'Floor Details', breadcrumb: 'Workspace / Hospital Structure' },
  { test: (path) => path === routes.main.profile, title: 'My Profile', breadcrumb: 'Account' },
  { test: (path) => path === routes.main.superAdminDashboard, title: 'Platform Dashboard', breadcrumb: 'Platform' },
  { test: (path) => path === routes.main.superAdminHospitals, title: 'Hospitals', breadcrumb: 'Platform' },
  { test: (path) => path.startsWith(`${routes.main.superAdminHospitals}/`), title: 'Hospital Details', breadcrumb: 'Platform / Hospitals' },
];
