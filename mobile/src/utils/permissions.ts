import type { AuthUserRole } from '../services/api';

export const PERMISSIONS = {
  // Hospital
  HOSPITAL_VIEW: 'hospital.view',
  HOSPITAL_UPDATE: 'hospital.update',

  // Hospital Structure (Floors & Rooms)
  STRUCTURE_VIEW: 'structure.view',
  STRUCTURE_CREATE: 'structure.create',
  STRUCTURE_UPDATE: 'structure.update',
  STRUCTURE_DELETE: 'structure.delete',
  STRUCTURE_MANAGE: 'structure.manage',

  // Employee Management (HRMS)
  EMPLOYEE_VIEW: 'employee.view',
  EMPLOYEE_CREATE: 'employee.create',
  EMPLOYEE_UPDATE: 'employee.update',
  EMPLOYEE_POSITION_UPDATE: 'employee.position.update',
  EMPLOYEE_DELETE: 'employee.delete',
  EMPLOYEE_DEACTIVATE: 'employee.delete',

  // Access Management
  ACCESS_VIEW: 'access.view',
  ACCESS_MANAGE: 'access.manage',

  // Roster Management (HRMS)
  ROSTER_VIEW_OWN: 'roster.view_own',
  ROSTER_VIEW: 'roster.view',
  ROSTER_MANAGE: 'roster.manage',

  // Leave Management (HRMS)
  LEAVE_APPLY: 'leave.apply',
  LEAVE_VIEW_OWN: 'leave.view_own',
  LEAVE_CANCEL_OWN: 'leave.cancel_own',
  LEAVE_VIEW_WORKFORCE: 'leave.view_workforce',
  LEAVE_VIEW: 'leave.view',
  LEAVE_APPROVE: 'leave.approve',
  LEAVE_REJECT: 'leave.reject',
  LEAVE_MANAGE: 'leave.manage',

  // Attendance & Regularization (HRMS)
  ATTENDANCE_VIEW_OWN: 'attendance.view_own',
  ATTENDANCE_VIEW: 'attendance.view',
  ATTENDANCE_MANAGE: 'attendance.manage',
  REGULARIZATION_VIEW: 'attendance.regularization.view',
  REGULARIZATION_APPROVE: 'attendance.regularization.approve',
  REGULARIZATION_REJECT: 'attendance.regularization.reject',
  REGULARIZATION_MANAGE: 'attendance.regularization.manage',

  // Position Management
  POSITION_VIEW: 'position.view',
  POSITION_CREATE: 'position.create',
  POSITION_UPDATE: 'position.update',
  POSITION_SCHEDULE_MANAGE: 'position.schedule.manage',
} as const;

export const ROLE_PERMISSIONS: Record<AuthUserRole, readonly string[]> = {
  super_admin: [
    PERMISSIONS.HOSPITAL_VIEW,
    PERMISSIONS.HOSPITAL_UPDATE,
    PERMISSIONS.STRUCTURE_VIEW,
    PERMISSIONS.EMPLOYEE_VIEW,
    PERMISSIONS.ATTENDANCE_VIEW,
  ],
  admin: Object.values(PERMISSIONS),
  employee: [
    PERMISSIONS.HOSPITAL_VIEW,
    PERMISSIONS.LEAVE_APPLY,
    PERMISSIONS.LEAVE_VIEW_OWN,
    PERMISSIONS.LEAVE_CANCEL_OWN,
    PERMISSIONS.ATTENDANCE_VIEW_OWN,
    PERMISSIONS.ROSTER_VIEW_OWN,
    PERMISSIONS.ROSTER_VIEW,
  ],
};

/**
 * Checks whether a role + assigned permissions grants a permission key,
 * matching the web frontend's permission inheritance rules.
 */
export function hasPermission(
  permission: string,
  role?: AuthUserRole,
  userPermissions: readonly string[] = [],
): boolean {
  if (!role) {
    return false;
  }

  if (role === 'admin') {
    return true;
  }

  const basePermissions = ROLE_PERMISSIONS[role] ?? [];
  if (basePermissions.includes(permission)) {
    return true;
  }

  const assigned = Array.isArray(userPermissions) ? userPermissions : [];
  if (assigned.includes(permission)) {
    return true;
  }

  if (
    assigned.includes(PERMISSIONS.ROSTER_MANAGE) &&
    (
      [
        PERMISSIONS.ROSTER_VIEW_OWN,
        PERMISSIONS.ROSTER_VIEW,
        PERMISSIONS.ROSTER_MANAGE,
      ] as readonly string[]
    ).includes(permission)
  ) {
    return true;
  }

  if (
    assigned.includes(PERMISSIONS.ROSTER_VIEW) &&
    (
      [PERMISSIONS.ROSTER_VIEW_OWN, PERMISSIONS.ROSTER_VIEW] as readonly string[]
    ).includes(permission)
  ) {
    return true;
  }

  if (
    assigned.includes(PERMISSIONS.STRUCTURE_MANAGE) &&
    (
      [
        PERMISSIONS.STRUCTURE_VIEW,
        PERMISSIONS.STRUCTURE_CREATE,
        PERMISSIONS.STRUCTURE_UPDATE,
        PERMISSIONS.STRUCTURE_DELETE,
        PERMISSIONS.STRUCTURE_MANAGE,
      ] as readonly string[]
    ).includes(permission)
  ) {
    return true;
  }

  if (
    assigned.includes(PERMISSIONS.LEAVE_MANAGE) &&
    (
      [
        PERMISSIONS.LEAVE_APPLY,
        PERMISSIONS.LEAVE_VIEW_OWN,
        PERMISSIONS.LEAVE_CANCEL_OWN,
        PERMISSIONS.LEAVE_VIEW_WORKFORCE,
        PERMISSIONS.LEAVE_VIEW,
        PERMISSIONS.LEAVE_APPROVE,
        PERMISSIONS.LEAVE_REJECT,
        PERMISSIONS.LEAVE_MANAGE,
      ] as readonly string[]
    ).includes(permission)
  ) {
    return true;
  }

  if (
    assigned.includes(PERMISSIONS.LEAVE_APPROVE) &&
    (
      [
        PERMISSIONS.LEAVE_APPROVE,
        PERMISSIONS.LEAVE_REJECT,
      ] as readonly string[]
    ).includes(permission)
  ) {
    return true;
  }

  if (
    (assigned.includes(PERMISSIONS.LEAVE_VIEW) ||
      assigned.includes(PERMISSIONS.LEAVE_VIEW_WORKFORCE)) &&
    (
      [
        PERMISSIONS.LEAVE_VIEW_WORKFORCE,
        PERMISSIONS.LEAVE_VIEW,
      ] as readonly string[]
    ).includes(permission)
  ) {
    return true;
  }

  if (
    (assigned.includes(PERMISSIONS.ATTENDANCE_MANAGE) ||
      assigned.includes(PERMISSIONS.REGULARIZATION_MANAGE)) &&
    (
      [
        PERMISSIONS.ATTENDANCE_VIEW_OWN,
        PERMISSIONS.ATTENDANCE_VIEW,
        PERMISSIONS.ATTENDANCE_MANAGE,
        PERMISSIONS.REGULARIZATION_VIEW,
        PERMISSIONS.REGULARIZATION_APPROVE,
        PERMISSIONS.REGULARIZATION_REJECT,
        PERMISSIONS.REGULARIZATION_MANAGE,
      ] as readonly string[]
    ).includes(permission)
  ) {
    return true;
  }

  if (
    assigned.includes(PERMISSIONS.POSITION_SCHEDULE_MANAGE) &&
    (
      [
        PERMISSIONS.POSITION_VIEW,
        PERMISSIONS.POSITION_UPDATE,
        PERMISSIONS.POSITION_SCHEDULE_MANAGE,
      ] as readonly string[]
    ).includes(permission)
  ) {
    return true;
  }

  return false;
}

export interface AccessRule {
  allowedRoles: readonly AuthUserRole[];
  requiredModule?: string;
  requiredPermission?: string;
  requiredAnyPermission?: readonly string[];
}

/**
 * Evaluates whether a user with the given role, permissions, and modules
 * satisfies an access rule's role, module, and permission constraints.
 */
export function canAccessRule(
  rule: AccessRule,
  role?: AuthUserRole,
  userPermissions: readonly string[] = [],
  userModules?: readonly string[],
): boolean {
  if (!role || !rule.allowedRoles.includes(role)) {
    return false;
  }

  if (role === 'admin' || role === 'super_admin') {
    return true;
  }

  const effectiveModules = Array.isArray(userModules) ? userModules : ['core'];

  if (rule.requiredModule && !effectiveModules.includes(rule.requiredModule)) {
    return false;
  }

  if (
    rule.requiredPermission &&
    !hasPermission(rule.requiredPermission, role, userPermissions)
  ) {
    return false;
  }

  if (
    rule.requiredAnyPermission &&
    !rule.requiredAnyPermission.some(perm =>
      hasPermission(perm, role, userPermissions),
    )
  ) {
    return false;
  }

  return true;
}

interface ModuleCapability extends AccessRule {
  label: string;
}

const MODULE_CAPABILITIES: readonly ModuleCapability[] = [
  {
    label: 'Dashboard',
    allowedRoles: ['admin', 'employee'],
    requiredModule: 'core',
  },
  {
    label: 'Hospital',
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.HOSPITAL_VIEW,
  },
  {
    label: 'Structure',
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.STRUCTURE_VIEW,
  },
  {
    label: 'Positions',
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.POSITION_VIEW,
  },
  {
    label: 'Employees',
    allowedRoles: ['admin', 'employee'],
    requiredModule: 'hrms',
    requiredPermission: PERMISSIONS.EMPLOYEE_VIEW,
  },
  {
    label: 'Attendance',
    allowedRoles: ['admin', 'employee'],
    requiredModule: 'hrms',
    requiredAnyPermission: [
      PERMISSIONS.ATTENDANCE_VIEW_OWN,
      PERMISSIONS.ATTENDANCE_VIEW,
      PERMISSIONS.ATTENDANCE_MANAGE,
    ],
  },
  {
    label: 'Leave Management',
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
    label: 'Roster',
    allowedRoles: ['admin', 'employee'],
    requiredModule: 'hrms',
    requiredAnyPermission: [
      PERMISSIONS.ROSTER_VIEW_OWN,
      PERMISSIONS.ROSTER_VIEW,
      PERMISSIONS.ROSTER_MANAGE,
    ],
  },
  {
    label: 'Access Management',
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.ACCESS_VIEW,
  },
];

/**
 * Returns the list of readable module access labels for a user's Profile view.
 */
export function getAccessibleModules(
  role?: AuthUserRole,
  userPermissions: readonly string[] = [],
  userModules: readonly string[] = [],
): string[] {
  if (role === 'super_admin') {
    return ['Dashboard', 'Hospitals'];
  }

  const effectiveModules = Array.isArray(userModules) ? userModules : [];
  const labels = MODULE_CAPABILITIES.filter(cap =>
    canAccessRule(cap, role, userPermissions, effectiveModules),
  ).map(cap => cap.label);

  if (labels.length === 0) {
    return ['Dashboard'];
  }

  return Array.from(new Set(labels));
}

/** Human-readable role title matching the web sidebar and profile views. */
export function getRoleDisplayName(role?: AuthUserRole): string {
  switch (role) {
    case 'super_admin':
      return 'Super Administrator';
    case 'admin':
      return 'Administrator';
    case 'employee':
      return 'Employee';
    default:
      return 'User';
  }
}
