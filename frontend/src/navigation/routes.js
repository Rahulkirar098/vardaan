export const routes = {
  public: {
    landing: '/',
    about: '/about',
    invite: '/invite/:token',
    deleteAccount: '/delete-account',
    privacy: '/privacy',
    terms: '/terms',
  },
  authentication: {
    login: '/login',
    register: '/register',
    forgotPassword: '/forgot-password',
    resetPassword: '/reset-password/:token',
  },
  main: {
    root: '/dashboard',
    overview: '/dashboard',
    hospital: '/hospital',
    structure: '/structure',
    structureFloor: '/structure/:floorId',
    positions: '/positions',
    employees: '/employees',
    attendance: '/attendance',
    leave: '/leaves',
    roster: '/roster',
    accessManagement: '/access-management',
    profile: '/profile',
    superAdminDashboard: '/super-admin/dashboard',
    superAdminHospitals: '/super-admin/hospitals',
    superAdminHospitalDetails: '/super-admin/hospitals/:hospitalId',
  },
};

export const getDefaultRedirectForRole = (role) => {
  if (role === 'super_admin') {
    return routes.main.superAdminDashboard;
  }

  if (role === 'admin' || role === 'employee') {
    return routes.main.overview;
  }

  return routes.authentication.login;
};
