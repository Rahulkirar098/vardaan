import type { ComponentType } from 'react';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import {
  ForgotPasswordScreen,
  LoginScreen,
  SplashScreen,
} from '../screen/auth';
import { HomeScreen } from '../screen/main';
import { routes, type RootRouteName } from './routes';

export interface StackRouteConfig<TName extends RootRouteName = RootRouteName> {
  name: TName;
  component: ComponentType;
  options?: NativeStackNavigationOptions;
}

/** Startup route mounted regardless of authentication state. */
export const startupNavigation: readonly StackRouteConfig[] = [
  {
    name: routes.authentication.splash,
    component: SplashScreen,
  },
];

/** Unauthenticated routes mounted while the user is signed out. */
export const authNavigation: readonly StackRouteConfig[] = [
  {
    name: routes.authentication.login,
    component: LoginScreen,
  },
  {
    name: routes.authentication.forgotPassword,
    component: ForgotPasswordScreen,
  },
];

/** Authenticated main application routes guarded by `selectCanAccessMainRoutes`. */
export const mainNavigation: readonly StackRouteConfig[] = [
  {
    name: routes.main.home,
    component: HomeScreen,
  },
];
