/**
 * Centralized backend endpoint constants relative to the `/api/v1` base URL.
 * Only verified authentication endpoints are included until feature modules
 * are reviewed and added incrementally.
 */
export const API_ENDPOINTS = {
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
  hrms: {
    attendance: {
      checkIn: '/hrms/attendance/check-in',
      checkOut: '/hrms/attendance/check-out',
      today: '/hrms/attendance/today',
      stats: '/hrms/attendance/stats',
    },
    roster: {
      myRoster: '/hrms/rosters/my-roster',
    },
    leaves: {
      my: '/hrms/leaves/my',
    },
  },
} as const;

export const PUBLIC_AUTH_ENDPOINTS: readonly string[] = [
  API_ENDPOINTS.auth.login,
  API_ENDPOINTS.auth.register,
  API_ENDPOINTS.auth.forgotPassword,
  API_ENDPOINTS.auth.resetPassword,
];
