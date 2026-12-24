export const routes = {
  public: {
    aboutUs: 'aboutUs',
    privacyPolicy: 'privacyPolicy',
    termsPolicy: 'termsPolicy',
  },
  authentication: {
    splash: 'splash',
    login: 'login',
    forgotPassword: 'forgotPassword',
  },
  main: {
    root: 'main',
    overview: 'overview',
    hospital: 'hospital',
    structure: 'structure',
    positions: 'positions',
    employees: 'employees',
    attendance: 'attendance',
    leave: 'leave',
    roster: 'roster',
    accessManagement: 'access-management',
    profile: 'profile',
    superAdminHospitals: 'super-admin-hospitals',
  },
} as const;

export type MainDrawerParamList = {
  [routes.main.overview]: undefined;
  [routes.main.hospital]: undefined;
  [routes.main.structure]: undefined;
  [routes.main.positions]: undefined;
  [routes.main.employees]: undefined;
  [routes.main.attendance]: undefined;
  [routes.main.leave]: undefined;
  [routes.main.roster]: undefined;
  [routes.main.accessManagement]: undefined;
  [routes.main.profile]: undefined;
  [routes.main.superAdminHospitals]: undefined;
};

export type MainDrawerRouteName = keyof MainDrawerParamList;

export type RootStackParamList = {
  [routes.public.aboutUs]: undefined;
  [routes.public.privacyPolicy]: undefined;
  [routes.public.termsPolicy]: undefined;
  [routes.authentication.splash]: undefined;
  [routes.authentication.login]: undefined;
  [routes.authentication.forgotPassword]: undefined;
  [routes.main.root]: undefined;
};

export type RootRouteName = keyof RootStackParamList;
