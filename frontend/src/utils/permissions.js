export const PERMISSIONS = Object.freeze({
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
});

export const ROLE_PERMISSIONS = Object.freeze({
  super_admin: Object.freeze([
    PERMISSIONS.HOSPITAL_VIEW,
    PERMISSIONS.HOSPITAL_UPDATE,
    PERMISSIONS.STRUCTURE_VIEW,
    PERMISSIONS.EMPLOYEE_VIEW,
    PERMISSIONS.ATTENDANCE_VIEW,
  ]),

  admin: Object.freeze(Object.values(PERMISSIONS)),

  employee: Object.freeze([
    PERMISSIONS.HOSPITAL_VIEW,
    PERMISSIONS.LEAVE_APPLY,
    PERMISSIONS.LEAVE_VIEW_OWN,
    PERMISSIONS.LEAVE_CANCEL_OWN,
    PERMISSIONS.ATTENDANCE_VIEW_OWN,
    PERMISSIONS.ROSTER_VIEW_OWN,
    PERMISSIONS.ROSTER_VIEW,
  ]),
});

/**
 * Checks whether a given role has a specific permission.
 * If role is omitted, attempts to read from localStorage.
 *
 * NOTE: Frontend permission checks are STRICTLY for UX purposes (hiding/disabling actions).
 * The backend remains the final authority for all security checks.
 *
 * @param {string} permission
 * @param {string} [role]
 * @param {string[]} [userPermissions]
 * @returns {boolean}
 */
export const hasPermission = (permission, role, userPermissions) => {
  const effectiveRole = role || localStorage.getItem('role');

  if (!effectiveRole) {
    return false;
  }

  if (effectiveRole === 'admin') {
    return true;
  }

  const basePermissions = ROLE_PERMISSIONS[effectiveRole] || [];
  if (basePermissions.includes(permission)) {
    return true;
  }

  // Check individually assigned permissions
  let assigned = userPermissions;
  if (!assigned) {
    try {
      const stored = localStorage.getItem('permissions');
      assigned = stored ? JSON.parse(stored) : [];
    } catch {
      assigned = [];
    }
  }

  if (Array.isArray(assigned) && assigned.includes(permission)) {
    return true;
  }

  if (Array.isArray(assigned) && assigned.includes(PERMISSIONS.ROSTER_MANAGE) && [
    PERMISSIONS.ROSTER_VIEW_OWN,
    PERMISSIONS.ROSTER_VIEW,
    PERMISSIONS.ROSTER_MANAGE,
  ].includes(permission)) {
    return true;
  }

  if (Array.isArray(assigned) && assigned.includes(PERMISSIONS.ROSTER_VIEW) && [
    PERMISSIONS.ROSTER_VIEW_OWN,
    PERMISSIONS.ROSTER_VIEW,
  ].includes(permission)) {
    return true;
  }

  if (Array.isArray(assigned) && assigned.includes(PERMISSIONS.STRUCTURE_MANAGE) && [
    PERMISSIONS.STRUCTURE_VIEW,
    PERMISSIONS.STRUCTURE_CREATE,
    PERMISSIONS.STRUCTURE_UPDATE,
    PERMISSIONS.STRUCTURE_DELETE,
    PERMISSIONS.STRUCTURE_MANAGE,
  ].includes(permission)) {
    return true;
  }

  if (Array.isArray(assigned) && assigned.includes(PERMISSIONS.LEAVE_MANAGE) && [
    PERMISSIONS.LEAVE_APPLY,
    PERMISSIONS.LEAVE_VIEW_OWN,
    PERMISSIONS.LEAVE_CANCEL_OWN,
    PERMISSIONS.LEAVE_VIEW_WORKFORCE,
    PERMISSIONS.LEAVE_VIEW,
    PERMISSIONS.LEAVE_APPROVE,
    PERMISSIONS.LEAVE_REJECT,
    PERMISSIONS.LEAVE_MANAGE,
  ].includes(permission)) {
    return true;
  }

  if (Array.isArray(assigned) && (assigned.includes(PERMISSIONS.LEAVE_VIEW) || assigned.includes(PERMISSIONS.LEAVE_VIEW_WORKFORCE)) && [
    PERMISSIONS.LEAVE_VIEW_WORKFORCE,
    PERMISSIONS.LEAVE_VIEW,
  ].includes(permission)) {
    return true;
  }

  if (Array.isArray(assigned) && (assigned.includes(PERMISSIONS.ATTENDANCE_MANAGE) || assigned.includes(PERMISSIONS.REGULARIZATION_MANAGE)) && [
    PERMISSIONS.ATTENDANCE_VIEW_OWN,
    PERMISSIONS.ATTENDANCE_VIEW,
    PERMISSIONS.ATTENDANCE_MANAGE,
    PERMISSIONS.REGULARIZATION_VIEW,
    PERMISSIONS.REGULARIZATION_APPROVE,
    PERMISSIONS.REGULARIZATION_REJECT,
    PERMISSIONS.REGULARIZATION_MANAGE,
  ].includes(permission)) {
    return true;
  }

  if (Array.isArray(assigned) && assigned.includes(PERMISSIONS.POSITION_SCHEDULE_MANAGE) && [
    PERMISSIONS.POSITION_VIEW,
    PERMISSIONS.POSITION_UPDATE,
    PERMISSIONS.POSITION_SCHEDULE_MANAGE,
  ].includes(permission)) {
    return true;
  }

  return false;
};

export const getPermissionsForRole = (role) => {
  const effectiveRole = role || localStorage.getItem('role');
  return ROLE_PERMISSIONS[effectiveRole] || [];
};

export const getStoredPermissions = () => {
  try {
    const stored = localStorage.getItem('permissions');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

/**
 * Returns dynamic list of accessible module labels based on role, permissions, and modules.
 */
export const getAccessibleModules = (role, userPermissions = [], userModules = []) => {
  if (role === 'super_admin') {
    return ['Dashboard', 'Hospitals'];
  }

  if (role === 'admin') {
    return [
      'Dashboard',
      'Hospital',
      'Structure',
      'Positions',
      'Employees',
      'Attendance',
      'Leave Management',
      'Roster',
      'Access Management',
    ];
  }

  const modules = [];

  if (Array.isArray(userModules) && userModules.includes('core')) {
    modules.push('Dashboard');
  }
  if (hasPermission(PERMISSIONS.HOSPITAL_VIEW, role, userPermissions)) {
    modules.push('Hospital');
  }
  if (hasPermission(PERMISSIONS.STRUCTURE_VIEW, role, userPermissions)) {
    modules.push('Structure');
  }
  if (hasPermission(PERMISSIONS.POSITION_VIEW, role, userPermissions)) {
    modules.push('Positions');
  }

  const effectiveModules = Array.isArray(userModules) ? userModules : [];
  if (effectiveModules.includes('hrms')) {
    if (hasPermission(PERMISSIONS.EMPLOYEE_VIEW, role, userPermissions)) {
      modules.push('Employees');
    }

    const hasAttendance = [
      PERMISSIONS.ATTENDANCE_VIEW_OWN,
      PERMISSIONS.ATTENDANCE_VIEW,
      PERMISSIONS.ATTENDANCE_MANAGE,
    ].some((p) => hasPermission(p, role, userPermissions));

    if (hasAttendance) {
      modules.push('Attendance');
    }

    const hasLeave = [
      PERMISSIONS.LEAVE_APPLY,
      PERMISSIONS.LEAVE_VIEW_OWN,
      PERMISSIONS.LEAVE_VIEW_WORKFORCE,
      PERMISSIONS.LEAVE_VIEW,
      PERMISSIONS.LEAVE_APPROVE,
      PERMISSIONS.LEAVE_MANAGE,
    ].some((p) => hasPermission(p, role, userPermissions));

    if (hasLeave) {
      modules.push('Leave Management');
    }

    const hasRoster = [
      PERMISSIONS.ROSTER_VIEW_OWN,
      PERMISSIONS.ROSTER_VIEW,
      PERMISSIONS.ROSTER_MANAGE,
    ].some((p) => hasPermission(p, role, userPermissions));

    if (hasRoster) {
      modules.push('Roster');
    }
  }

  if (hasPermission(PERMISSIONS.ACCESS_VIEW, role, userPermissions)) {
    modules.push('Access Management');
  }

  if (modules.length === 0) {
    modules.push('Dashboard');
  }

  return Array.from(new Set(modules));
};
