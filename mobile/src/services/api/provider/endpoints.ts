/**
 * Centralized backend endpoint constants relative to the `/api/v1` base URL.
 * Only verified authentication endpoints are included until feature modules
 * are reviewed and added incrementally.
 */
export const API_ENDPOINTS = {
  accessManagement: {
    users: '/access-management/users',
    byId: (userId: string) => `/access-management/${userId}`,
  },
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    me: '/auth/me',
    changePassword: '/auth/change-password',
    profile: '/auth/profile',
  },
  hospital: {
    base: '/hospitals',
    me: '/hospitals/me',
    overview: '/hospitals/overview',
    byId: (id: string) => `/hospitals/${id}`,
  },
  structure: {
    floors: (hospitalId: string) => `/hospitals/${hospitalId}/floors`,
    floorById: (hospitalId: string, floorId: string) =>
      `/hospitals/${hospitalId}/floors/${floorId}`,
    rooms: (hospitalId: string, floorId: string) =>
      `/hospitals/${hospitalId}/floors/${floorId}/rooms`,
    roomById: (hospitalId: string, floorId: string, roomId: string) =>
      `/hospitals/${hospitalId}/floors/${floorId}/rooms/${roomId}`,
  },
  positions: {
    base: '/positions',
    byId: (id: string) => `/positions/${id}`,
    status: (id: string) => `/positions/${id}/status`,
  },
  superAdmin: {
    hospitals: '/super-admin/hospitals',
    hospitalById: (id: string) => `/super-admin/hospitals/${id}`,
  },
  hrms: {
    attendance: {
      base: '/hrms/attendance',
      checkIn: '/hrms/attendance/check-in',
      checkOut: '/hrms/attendance/check-out',
      today: '/hrms/attendance/today',
      my: '/hrms/attendance/my',
      stats: '/hrms/attendance/stats',
      regularization: '/hrms/attendance/regularization',
      myRegularizations: '/hrms/attendance/regularization/my',
      cancelRegularization: (id: string) =>
        `/hrms/attendance/regularization/${id}/cancel`,
      approveRegularization: (id: string) =>
        `/hrms/attendance/regularization/${id}/approve`,
      rejectRegularization: (id: string) =>
        `/hrms/attendance/regularization/${id}/reject`,
    },
    roster: {
      myRoster: '/hrms/rosters/my-roster',
      base: '/hrms/rosters',
      history: '/hrms/rosters/history',
      byId: (id: string) => `/hrms/rosters/${id}`,
      duplicate: (id: string) => `/hrms/rosters/${id}/duplicate`,
      publish: (id: string) => `/hrms/rosters/${id}/publish`,
      share: (id: string) => `/hrms/rosters/${id}/share`,
      comments: (id: string) => `/hrms/rosters/${id}/comments`,
      resolveComment: (id: string, commentId: string) =>
        `/hrms/rosters/${id}/comments/${commentId}/resolve`,
      assignments: (id: string) => `/hrms/rosters/${id}/assignments`,
      bulkRangeAssignments: (id: string) =>
        `/hrms/rosters/${id}/assignments/bulk-range`,
      assignmentById: (id: string, assignmentId: string) =>
        `/hrms/rosters/${id}/assignments/${assignmentId}`,
      templates: '/hrms/roster-templates',
      templateById: (id: string) => `/hrms/roster-templates/${id}`,
      duplicateTemplate: (id: string) =>
        `/hrms/roster-templates/${id}/duplicate`,
      deactivateTemplate: (id: string) =>
        `/hrms/roster-templates/${id}/deactivate`,
      matrixTemplates: '/hrms/roster-matrix-templates',
      matrixTemplateById: (id: string) => `/hrms/roster-matrix-templates/${id}`,
    },
    leaves: {
      base: '/hrms/leaves',
      my: '/hrms/leaves/my',
      calendar: '/hrms/leaves/calendar',
      stats: '/hrms/leaves/stats',
      byId: (id: string) => `/hrms/leaves/${id}`,
      approve: (id: string) => `/hrms/leaves/${id}/approve`,
      reject: (id: string) => `/hrms/leaves/${id}/reject`,
      cancel: (id: string) => `/hrms/leaves/${id}/cancel`,
    },
    employees: {
      base: '/hrms/employees',
      byId: (id: string) => `/hrms/employees/${id}`,
      status: (id: string) => `/hrms/employees/${id}/status`,
      stats: '/hrms/employees/stats',
      invite: '/hrms/employees/invite',
      invitations: '/hrms/employees/invitations',
      resendInvitation: (id: string) =>
        `/hrms/employees/invitations/${id}/resend`,
      cancelInvitation: (id: string) =>
        `/hrms/employees/invitations/${id}/cancel`,
    },
  },
} as const;

export const PUBLIC_AUTH_ENDPOINTS: readonly string[] = [
  API_ENDPOINTS.auth.login,
  API_ENDPOINTS.auth.register,
  API_ENDPOINTS.auth.forgotPassword,
  API_ENDPOINTS.auth.resetPassword,
];
