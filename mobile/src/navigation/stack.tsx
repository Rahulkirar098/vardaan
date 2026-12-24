import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '../redux';
import MainDrawer from './drawer';
import {
  authNavigation,
  drawerNavigation,
  publicNavigation,
  startupNavigation,
  type StackRouteConfig,
} from './navigationConfig';
import { navigationRef, resetNavigation } from './navigationRef';
import { routes, type RootStackParamList } from './routes';
import { selectCanAccessMainRoutes } from './guards';

const Stack = createNativeStackNavigator<RootStackParamList>();

const mainNavigation: readonly StackRouteConfig[] = [
  {
    name: routes.main.root,
    component: MainDrawer,
  },
];

const isAuthRoute = (routeName?: string): boolean =>
  authNavigation.some(item => item.name === routeName);

const isPublicRoute = (routeName?: string): boolean =>
  publicNavigation.some(item => item.name === routeName);

const isMainRoute = (routeName?: string): boolean =>
  routeName === routes.main.root ||
  drawerNavigation.some(item => item.name === routeName);

const renderStackScreens = (items: readonly StackRouteConfig[]) =>
  items.map(item => (
    <Stack.Screen
      key={item.name}
      name={item.name}
      component={item.component}
      options={item.options}
    />
  ));

function RootStack() {
  const canAccessMainRoutes = useAppSelector(selectCanAccessMainRoutes);
  const authStatus = useAppSelector(state => state.auth.status);
  const [hasCompletedStartup, setHasCompletedStartup] = React.useState(
    () => canAccessMainRoutes,
  );

  React.useEffect(() => {
    if (canAccessMainRoutes) {
      setHasCompletedStartup(true);
      const currentRoute = navigationRef.isReady()
        ? navigationRef.getCurrentRoute()?.name
        : undefined;
      if (!isMainRoute(currentRoute) && !isPublicRoute(currentRoute)) {
        resetNavigation(routes.main.root);
      }
    }
  }, [canAccessMainRoutes]);

  React.useEffect(() => {
    if (authStatus !== 'unauthenticated' || !navigationRef.isReady()) {
      return;
    }

    const currentRoute = navigationRef.getCurrentRoute()?.name;
    if (
      currentRoute !== routes.authentication.splash &&
      !isAuthRoute(currentRoute) &&
      !isPublicRoute(currentRoute)
    ) {
      resetNavigation(routes.authentication.login);
    }
  }, [authStatus]);

  return (
    <Stack.Navigator
      initialRouteName={
        canAccessMainRoutes
          ? routes.main.root
          : hasCompletedStartup
            ? routes.authentication.login
            : routes.authentication.splash
      }
      screenOptions={{ headerShown: false }}
    >
      {canAccessMainRoutes ? (
        <>
          {renderStackScreens(mainNavigation)}
          {renderStackScreens(publicNavigation)}
        </>
      ) : (
        <>
          {!hasCompletedStartup
            ? renderStackScreens(startupNavigation)
            : null}
          {renderStackScreens(authNavigation)}
          {renderStackScreens(publicNavigation)}
        </>
      )}
    </Stack.Navigator>
  );
}

export default RootStack;
