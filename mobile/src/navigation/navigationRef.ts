import { createNavigationContainerRef } from '@react-navigation/native';
import { routes, type RootRouteName, type RootStackParamList } from './routes';

export const navigationRef =
  createNavigationContainerRef<RootStackParamList>();

export const isNavigationReady = (): boolean => navigationRef.isReady();

const isRouteRegistered = (routeName: RootRouteName): boolean => {
  if (!navigationRef.isReady()) return false;

  const rootState = navigationRef.getRootState();
  return rootState?.routeNames.includes(routeName) ?? false;
};

export const navigate = (routeName: RootRouteName): boolean => {
  if (!isRouteRegistered(routeName)) return false;

  navigationRef.navigate(routeName);
  return true;
};

export const goBackOrHome = (isAuthenticated: boolean): boolean => {
  if (navigationRef.isReady() && navigationRef.canGoBack()) {
    navigationRef.goBack();
    return true;
  }

  return navigate(
    isAuthenticated ? routes.main.root : routes.authentication.login,
  );
};

export const resetNavigation = (routeName: RootRouteName): boolean => {
  if (!isRouteRegistered(routeName)) return false;

  navigationRef.resetRoot({
    index: 0,
    routes: [{ name: routeName }],
  });
  return true;
};
