/**
 * Centralized backend endpoint constants relative to the `/api/v1` base URL.
 */
export const API_ENDPOINTS = {
  accessManagement: {
    users: '/access-management/users',
    byId: (userId) => `/access-management/${userId}`,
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
    deleteAccountRequest: '/auth/delete-account-request',
  },
  hospital: {
    base: '/hospitals',
    me: '/hospitals/me',
    overview: '/hospitals/overview',
    byId: (id) => `/hospitals/${id}`,
  },
  structure: {
    floors: (hospitalId) => `/hospitals/${hospitalId}/floors`,
    floorById: (hospitalId, floorId) =>
      `/hospitals/${hospitalId}/floors/${floorId}`,
    rooms: (hospitalId, floorId) =>
      `/hospitals/${hospitalId}/floors/${floorId}/rooms`,
    roomById: (hospitalId, floorId, roomId) =>
      `/hospitals/${hospitalId}/floors/${floorId}/rooms/${roomId}`,
  },
  positions: {
    base: '/positions',
    byId: (id) => `/positions/${id}`,
    status: (id) => `/positions/${id}/status`,
  },
  modules: {
    base: '/modules',
    byKey: (moduleKey) => `/modules/${moduleKey}`,
  },
  superAdmin: {
    hospitals: '/super-admin/hospitals',
    hospitalById: (id) => `/super-admin/hospitals/${id}`,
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
      cancelRegularization: (id) =>
        `/hrms/attendance/regularization/${id}/cancel`,
      approveRegularization: (id) =>
        `/hrms/attendance/regularization/${id}/approve`,
      rejectRegularization: (id) =>
        `/hrms/attendance/regularization/${id}/reject`,
    },
    roster: {
      myRoster: '/hrms/rosters/my-roster',
      base: '/hrms/rosters',
      history: '/hrms/rosters/history',
      byId: (id) => `/hrms/rosters/${id}`,
      publish: (id) => `/hrms/rosters/${id}/publish`,
      share: (id) => `/hrms/rosters/${id}/share`,
      comments: (id) => `/hrms/rosters/${id}/comments`,
      resolveComment: (id, commentId) =>
        `/hrms/rosters/${id}/comments/${commentId}/resolve`,
      assignments: (id) => `/hrms/rosters/${id}/assignments`,
      bulkRangeAssignments: (id) =>
        `/hrms/rosters/${id}/assignments/bulk-range`,
      assignmentById: (id, assignmentId) =>
        `/hrms/rosters/${id}/assignments/${assignmentId}`,
      templates: '/hrms/roster-templates',
      templateById: (id) => `/hrms/roster-templates/${id}`,
      duplicateTemplate: (id) => `/hrms/roster-templates/${id}/duplicate`,
      deactivateTemplate: (id) => `/hrms/roster-templates/${id}/deactivate`,
      matrixTemplates: '/hrms/roster-matrix-templates',
      matrixTemplateById: (id) => `/hrms/roster-matrix-templates/${id}`,
    },
    leaves: {
      base: '/hrms/leaves',
      my: '/hrms/leaves/my',
      calendar: '/hrms/leaves/calendar',
      stats: '/hrms/leaves/stats',
      byId: (id) => `/hrms/leaves/${id}`,
      approve: (id) => `/hrms/leaves/${id}/approve`,
      reject: (id) => `/hrms/leaves/${id}/reject`,
      cancel: (id) => `/hrms/leaves/${id}/cancel`,
    },
    employees: {
      base: '/hrms/employees',
      byId: (id) => `/hrms/employees/${id}`,
      status: (id) => `/hrms/employees/${id}/status`,
      stats: '/hrms/employees/stats',
      invite: '/hrms/employees/invite',
      invitations: '/hrms/employees/invitations',
      resendInvitation: (id) => `/hrms/employees/invitations/${id}/resend`,
      cancelInvitation: (id) => `/hrms/employees/invitations/${id}/cancel`,
      invitationByToken: (token) => `/hrms/employee-invitations/${token}`,
      acceptInvitation: (token) =>
        `/hrms/employee-invitations/${token}/accept`,
    },
  },
};

export const PUBLIC_AUTH_ENDPOINTS = [
  API_ENDPOINTS.auth.login,
  API_ENDPOINTS.auth.register,
  API_ENDPOINTS.auth.forgotPassword,
  API_ENDPOINTS.auth.resetPassword,
  '/employee-invitations',
];
