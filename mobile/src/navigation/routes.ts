export const routes = {
  authentication: {
    splash: 'splash',
    login: 'login',
    forgotPassword: 'forgotPassword',
  },
  main: {
    root: 'main',
    overview: 'overview',
  },
} as const;

export type MainDrawerParamList = {
  [routes.main.overview]: undefined;
};

export type MainDrawerRouteName = keyof MainDrawerParamList;

export type RootStackParamList = {
  [routes.authentication.splash]: undefined;
  [routes.authentication.login]: undefined;
  [routes.authentication.forgotPassword]: undefined;
  [routes.main.root]: undefined;
};

export type RootRouteName = keyof RootStackParamList;
