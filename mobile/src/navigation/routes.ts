export const routes = {
  authentication: {
    splash: 'splash',
    login: 'login',
  },
  main: {
    home: 'home',
  },
} as const;

export type RootStackParamList = {
  [routes.authentication.splash]: undefined;
  [routes.authentication.login]: undefined;
  [routes.main.home]: undefined;
};

export type RootRouteName = keyof RootStackParamList;
