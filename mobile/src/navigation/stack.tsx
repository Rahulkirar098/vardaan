import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '../redux';
import {
  authNavigation,
  mainNavigation,
  startupNavigation,
  type StackRouteConfig,
} from './navigationConfig';
import { navigationRef, resetNavigation } from './navigationRef';
import { routes, type RootStackParamList } from './routes';
import { selectCanAccessMainRoutes } from './guards';

const Stack = createNativeStackNavigator<RootStackParamList>();

const isAuthRoute = (routeName?: string): boolean =>
  authNavigation.some(item => item.name === routeName);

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

  React.useEffect(() => {
    if (canAccessMainRoutes) {
      resetNavigation(routes.main.home);
    }
  }, [canAccessMainRoutes]);

  React.useEffect(() => {
    if (authStatus !== 'unauthenticated' || !navigationRef.isReady()) {
      return;
    }

    const currentRoute = navigationRef.getCurrentRoute()?.name;
    if (
      currentRoute !== routes.authentication.splash &&
      !isAuthRoute(currentRoute)
    ) {
      resetNavigation(routes.authentication.login);
    }
  }, [authStatus]);

  return (
    <Stack.Navigator
      initialRouteName={routes.authentication.splash}
      screenOptions={{ headerShown: false }}
    >
      {renderStackScreens(startupNavigation)}
      {renderStackScreens(
        canAccessMainRoutes ? mainNavigation : authNavigation,
      )}
    </Stack.Navigator>
  );
}

export default RootStack;
