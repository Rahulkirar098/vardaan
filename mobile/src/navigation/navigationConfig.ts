import type { ComponentType } from 'react';
import type { DrawerNavigationOptions } from '@react-navigation/drawer';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import {
  Briefcase,
  Building,
  CalendarDays,
  CalendarRange,
  CircleUserRound,
  Clock,
  KeyRound,
  Layers,
  LayoutGrid,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import {
  AboutUsScreen,
  ForgotPasswordScreen,
  LoginScreen,
  PrivacyPolicyScreen,
  SplashScreen,
  TermsPolicyScreen,
} from '../screen/auth';
import {
  AccessManagementScreen,
  AttendanceScreen,
  EmployeesScreen,
  HospitalScreen,
  LeaveScreen,
  OverviewScreen,
  PositionsScreen,
  ProfileScreen,
  RosterScreen,
  StructureScreen,
  SuperAdminHospitalsScreen,
} from '../screen/main';
import {
  routes,
  type MainDrawerRouteName,
  type RootRouteName,
} from './routes';

export interface StackRouteConfig<TName extends RootRouteName = RootRouteName> {
  name: TName;
  component: ComponentType;
  options?: NativeStackNavigationOptions;
}

export interface DrawerRouteConfig<
  TName extends MainDrawerRouteName = MainDrawerRouteName,
> {
  name: TName;
  title: string;
  icon: LucideIcon;
  component: ComponentType;
  options?: DrawerNavigationOptions;
}

/** Startup route mounted regardless of authentication state. */
export const startupNavigation: readonly StackRouteConfig[] = [
  {
    name: routes.authentication.splash,
    component: SplashScreen,
  },
];

/** Informational and policy screens accessible both before and after sign-in. */
export const publicNavigation: readonly StackRouteConfig[] = [
  {
    name: routes.public.aboutUs,
    component: AboutUsScreen,
  },
  {
    name: routes.public.privacyPolicy,
    component: PrivacyPolicyScreen,
  },
  {
    name: routes.public.termsPolicy,
    component: TermsPolicyScreen,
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

/** Authenticated drawer screens rendered inside `MainDrawer`. */
export const drawerNavigation: readonly DrawerRouteConfig[] = [
  {
    name: routes.main.overview,
    title: 'Overview',
    icon: LayoutGrid,
    component: OverviewScreen,
  },
  {
    name: routes.main.hospital,
    title: 'Hospital',
    icon: Building,
    component: HospitalScreen,
  },
  {
    name: routes.main.structure,
    title: 'Hospital Structure',
    icon: Layers,
    component: StructureScreen,
  },
  {
    name: routes.main.positions,
    title: 'Positions',
    icon: Briefcase,
    component: PositionsScreen,
  },
  {
    name: routes.main.employees,
    title: 'Employees',
    icon: Users,
    component: EmployeesScreen,
  },
  {
    name: routes.main.attendance,
    title: 'Attendance',
    icon: Clock,
    component: AttendanceScreen,
  },
  {
    name: routes.main.leave,
    title: 'Leave Management',
    icon: CalendarDays,
    component: LeaveScreen,
  },
  {
    name: routes.main.roster,
    title: 'Roster',
    icon: CalendarRange,
    component: RosterScreen,
  },
  {
    name: routes.main.accessManagement,
    title: 'Access Management',
    icon: KeyRound,
    component: AccessManagementScreen,
  },
  {
    name: routes.main.profile,
    title: 'My Profile',
    icon: CircleUserRound,
    component: ProfileScreen,
  },
  {
    name: routes.main.superAdminHospitals,
    title: 'Hospitals',
    icon: Building,
    component: SuperAdminHospitalsScreen,
  },
];
