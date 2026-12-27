import React from 'react';
import {
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  SafeAreaInsetsContext,
} from 'react-native-safe-area-context';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  type DrawerContentComponentProps,
  type DrawerHeaderProps,
} from '@react-navigation/drawer';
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
  LogOut,
  Menu,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import {
  AppAvatar,
  AppHeader,
  AppIcon,
  AppIconButton,
  AppText,
} from '../components/common';
import { useAppDispatch, useAppSelector } from '../redux';
import { setUnauthenticated } from '../redux/reducer/auth';
import { logout, type AuthUserRole } from '../services/api';
import { clearAuthToken } from '../services/storage';
import { colors, glassColors, radius, shadows, sizing, spacing } from '../theme';
import {
  canAccessRule,
  clamp,
  getRoleDisplayName,
  PERMISSIONS,
} from '../utils';
import { drawerNavigation, type DrawerRouteConfig } from './navigationConfig';
import {
  routes,
  type MainDrawerParamList,
  type MainDrawerRouteName,
} from './routes';

const Drawer = createDrawerNavigator<MainDrawerParamList>();

const DEFAULT_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };
const DRAWER_MIN_WIDTH = 240;
const DRAWER_MAX_WIDTH = 320;
const DRAWER_PORTRAIT_RATIO = 0.76;
const DRAWER_LANDSCAPE_RATIO = 0.42;

export const SECTION_ORDER = [
  'MAIN',
  'HOSPITAL',
  'WORKFORCE',
  'ACCESS',
  'ACCOUNT',
] as const;

export type DrawerSectionTitle = (typeof SECTION_ORDER)[number];

export interface DrawerSectionItem {
  key: string;
  label: string;
  section: DrawerSectionTitle;
  icon: LucideIcon;
  allowedRoles: readonly AuthUserRole[];
  routeName?: MainDrawerRouteName;
  requiredModule?: string;
  requiredPermission?: string;
  requiredAnyPermission?: readonly string[];
}

export interface DrawerSection {
  title: DrawerSectionTitle;
  items: readonly DrawerSectionItem[];
}

const DRAWER_MENU_ITEMS: readonly DrawerSectionItem[] = [
  {
    key: routes.main.overview,
    label: 'Dashboard',
    section: 'MAIN',
    icon: LayoutGrid,
    routeName: routes.main.overview,
    allowedRoles: ['admin', 'employee'],
  },
  {
    key: routes.main.hospital,
    label: 'Hospital',
    section: 'HOSPITAL',
    icon: Building,
    routeName: routes.main.hospital,
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.HOSPITAL_VIEW,
  },
  {
    key: routes.main.structure,
    label: 'Hospital Structure',
    section: 'HOSPITAL',
    icon: Layers,
    routeName: routes.main.structure,
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.STRUCTURE_VIEW,
  },
  {
    key: routes.main.positions,
    label: 'Positions',
    section: 'HOSPITAL',
    icon: Briefcase,
    routeName: routes.main.positions,
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.POSITION_VIEW,
  },
  {
    key: routes.main.employees,
    label: 'Employees',
    section: 'WORKFORCE',
    icon: Users,
    routeName: routes.main.employees,
    allowedRoles: ['admin', 'employee'],
    requiredModule: 'hrms',
    requiredPermission: PERMISSIONS.EMPLOYEE_VIEW,
  },
  {
    key: routes.main.attendance,
    label: 'Attendance',
    section: 'WORKFORCE',
    icon: Clock,
    routeName: routes.main.attendance,
    allowedRoles: ['admin', 'employee'],
    requiredModule: 'hrms',
    requiredAnyPermission: [
      PERMISSIONS.ATTENDANCE_VIEW_OWN,
      PERMISSIONS.ATTENDANCE_VIEW,
      PERMISSIONS.ATTENDANCE_MANAGE,
      PERMISSIONS.REGULARIZATION_VIEW,
      PERMISSIONS.REGULARIZATION_MANAGE,
    ],
  },
  {
    key: 'leaves',
    label: 'Leave Management',
    section: 'WORKFORCE',
    icon: CalendarDays,
    routeName: routes.main.leave,
    allowedRoles: ['admin', 'employee'],
    requiredModule: 'hrms',
    requiredAnyPermission: [
      PERMISSIONS.LEAVE_APPLY,
      PERMISSIONS.LEAVE_VIEW_OWN,
      PERMISSIONS.LEAVE_CANCEL_OWN,
      PERMISSIONS.LEAVE_VIEW_WORKFORCE,
      PERMISSIONS.LEAVE_VIEW,
      PERMISSIONS.LEAVE_APPROVE,
      PERMISSIONS.LEAVE_REJECT,
      PERMISSIONS.LEAVE_MANAGE,
    ],
  },
  {
    key: routes.main.roster,
    label: 'Roster',
    section: 'WORKFORCE',
    icon: CalendarRange,
    routeName: routes.main.roster,
    allowedRoles: ['admin', 'employee'],
    requiredModule: 'hrms',
    requiredAnyPermission: [
      PERMISSIONS.ROSTER_VIEW_OWN,
      PERMISSIONS.ROSTER_VIEW,
      PERMISSIONS.ROSTER_MANAGE,
    ],
  },
  {
    key: routes.main.accessManagement,
    label: 'Access Management',
    section: 'ACCESS',
    icon: KeyRound,
    routeName: routes.main.accessManagement,
    allowedRoles: ['admin', 'employee'],
    requiredPermission: PERMISSIONS.ACCESS_VIEW,
  },
  {
    key: routes.main.profile,
    label: 'My Profile',
    section: 'ACCOUNT',
    icon: CircleUserRound,
    routeName: routes.main.profile,
    allowedRoles: ['admin', 'super_admin', 'employee'],
  },
];

const SUPER_ADMIN_DRAWER_ITEMS: readonly DrawerSectionItem[] = [
  {
    key: routes.main.overview,
    label: 'Dashboard',
    section: 'MAIN',
    icon: LayoutGrid,
    routeName: routes.main.overview,
    allowedRoles: ['super_admin'],
  },
  {
    key: routes.main.superAdminHospitals,
    label: 'Hospitals',
    section: 'HOSPITAL',
    icon: Building,
    routeName: routes.main.superAdminHospitals,
    allowedRoles: ['super_admin'],
  },
  {
    key: routes.main.profile,
    label: 'My Profile',
    section: 'ACCOUNT',
    icon: CircleUserRound,
    routeName: routes.main.profile,
    allowedRoles: ['super_admin'],
  },
];

const groupItemsIntoSections = (
  items: readonly DrawerSectionItem[],
): DrawerSection[] => {
  const grouped = new Map<DrawerSectionTitle, DrawerSectionItem[]>();

  items.forEach(item => {
    const existing = grouped.get(item.section);
    if (existing) {
      existing.push(item);
    } else {
      grouped.set(item.section, [item]);
    }
  });

  const sections: DrawerSection[] = [];
  SECTION_ORDER.forEach(sectionTitle => {
    const sectionItems = grouped.get(sectionTitle);
    if (sectionItems && sectionItems.length > 0) {
      sections.push({ title: sectionTitle, items: sectionItems });
    }
  });

  return sections;
};

/**
 * Filters and groups drawer menu config by user role, assigned modules, and permissions.
 */
export const getDrawerSectionsForRole = (
  role?: AuthUserRole,
  userPermissions?: readonly string[],
  userModules?: readonly string[],
): DrawerSection[] => {
  if (role === 'super_admin') {
    return groupItemsIntoSections(SUPER_ADMIN_DRAWER_ITEMS);
  }

  if (role === 'admin' || role === 'employee') {
    const items = DRAWER_MENU_ITEMS.filter(item =>
      canAccessRule(item, role, userPermissions, userModules),
    );
    return groupItemsIntoSections(items);
  }

  return [];
};

const renderDrawerHeader = ({
  navigation,
  options,
  route,
}: DrawerHeaderProps) => (
  <AppHeader
    safeArea
    testID={`drawer-header-${route.name}`}
    title={options.title ?? route.name}
    titleAlignment="center"
    leftElement={
      <AppIconButton
        accessibilityLabel="Open navigation menu"
        icon={Menu}
        onPress={() => navigation.openDrawer()}
        size="medium"
        testID="drawer-hamburger-button"
        variant="ghost"
      />
    }
  />
);

function MainDrawerContent({
  state,
  navigation,
}: DrawerContentComponentProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(rootState => rootState.auth.user);
  const insets = React.useContext(SafeAreaInsetsContext) ?? DEFAULT_INSETS;
  const [selectedUiKey, setSelectedUiKey] = React.useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const sections = React.useMemo(
    () =>
      getDrawerSectionsForRole(
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const activeRouteName = state.routes[state.index]?.name;
  const activeKey = selectedUiKey ?? activeRouteName ?? routes.main.overview;
  const hospitalTitle =
    user?.hospitalName?.trim() ||
    (user?.role === 'super_admin' ? 'Super Admin' : 'Hospital Workspace');
  const displayName = user?.name?.trim() || 'User';
  const userSubtitle =
    user?.positionName?.trim() || getRoleDisplayName(user?.role);

  const handleLogout = async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    try {
      await logout().catch(() => undefined);
    } finally {
      await clearAuthToken().catch(() => false);
      dispatch(setUnauthenticated());
      setIsLoggingOut(false);
    }
  };

  return (
    <View
      style={[
        styles.drawerRoot,
        {
          paddingTop: insets.top + spacing.md,
          paddingBottom: insets.bottom + spacing.md,
          paddingLeft: insets.left,
        },
      ]}
      testID="drawer-content-container"
    >
      <Svg
        accessible={false}
        pointerEvents="none"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
        viewBox="0 0 300 720"
        width="100%"
        height="100%"
      >
        <Defs>
          <LinearGradient id="drawerGlassBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={glassColors.canvasPink} stopOpacity={0.60} />
            <Stop offset="50%" stopColor={glassColors.canvasSky} stopOpacity={0.78} />
            <Stop offset="100%" stopColor={glassColors.canvasMint} stopOpacity={0.65} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="300" height="720" fill="url(#drawerGlassBg)" />
      </Svg>
      <View style={styles.brandHeader}>
        <AppAvatar
          backgroundColor="primary"
          name={hospitalTitle}
          size="medium"
          style={styles.brandAvatar}
          textColor="white"
        />
        <View style={styles.brandTextGroup}>
          <AppText
            color="primary"
            numberOfLines={1}
            variant="body"
            weight="bold"
          >
            {hospitalTitle}
          </AppText>
          <AppText
            color="textSecondary"
            numberOfLines={1}
            variant="caption"
            weight="semibold"
          >
            VARDAAN
          </AppText>
        </View>
      </View>

      <DrawerContentScrollView
        contentContainerStyle={styles.drawerScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {sections.map((section, sectionIndex) => (
          <View key={section.title} style={styles.sectionBlock}>
            <AppText
              style={[
                styles.sectionTitle,
                sectionIndex === 0 && styles.firstSectionTitle,
              ]}
              variant="caption"
              weight="bold"
            >
              {section.title}
            </AppText>

            {section.items.map(item => {
              const isSelected = activeKey === item.key;

              const handlePress = () => {
                if (item.routeName) {
                  setSelectedUiKey(null);
                  if (activeRouteName !== item.routeName) {
                    navigation.navigate(item.routeName);
                  }
                } else {
                  setSelectedUiKey(item.key);
                }
                navigation.closeDrawer();
              };

              return (
                <Pressable
                  key={item.key}
                  accessibilityLabel={item.label}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={handlePress}
                  style={({ pressed }) => [
                    styles.menuRow,
                    isSelected && styles.menuRowActive,
                    pressed && !isSelected && styles.menuRowPressed,
                  ]}
                  testID={`drawer-item-${item.key}`}
                >
                  <AppIcon
                    color={isSelected ? colors.primary : colors.textSecondary}
                    icon={item.icon}
                    size="md"
                  />
                  <AppText
                    color={isSelected ? 'textPrimary' : 'textSecondary'}
                    numberOfLines={1}
                    style={styles.flexLabel}
                    variant="bodySmall"
                    weight={isSelected ? 'bold' : 'medium'}
                  >
                    {item.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        ))}
      </DrawerContentScrollView>

      <View style={styles.footerSection}>
        <View style={styles.userCard}>
          <AppAvatar
            backgroundColor="primary"
            name={displayName}
            size="medium"
            textColor="white"
          />
          <View style={styles.userMeta}>
            <AppText
              color="primary"
              numberOfLines={1}
              variant="bodySmall"
              weight="bold"
            >
              {displayName}
            </AppText>
            <AppText
              color="textSecondary"
              numberOfLines={1}
              variant="caption"
            >
              {userSubtitle}
            </AppText>
          </View>
          <AppIconButton
            accessibilityLabel="Sign Out"
            disabled={isLoggingOut}
            icon={LogOut}
            onPress={handleLogout}
            size="small"
            testID="drawer-logout-item"
            variant="ghost"
          />
        </View>
      </View>
    </View>
  );
}

const renderDrawerContent = (props: DrawerContentComponentProps) => (
  <MainDrawerContent {...props} />
);

const renderDrawerScreens = (items: readonly DrawerRouteConfig[]) =>
  items.map(item => (
    <Drawer.Screen
      key={item.name}
      name={item.name}
      component={item.component}
      options={{
        title: item.title,
        ...item.options,
      }}
    />
  ));

function MainDrawer() {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const isLandscape = windowWidth > windowHeight;
  const drawerWidth = clamp(
    Math.round(
      windowWidth * (isLandscape ? DRAWER_LANDSCAPE_RATIO : DRAWER_PORTRAIT_RATIO),
    ),
    DRAWER_MIN_WIDTH,
    DRAWER_MAX_WIDTH,
  );

  return (
    <Drawer.Navigator
      drawerContent={renderDrawerContent}
      initialRouteName={routes.main.overview}
      screenOptions={{
        drawerPosition: 'left',
        drawerStyle: [styles.drawerStyle, { width: drawerWidth }],
        drawerType: 'front',
        header: renderDrawerHeader,
        headerShown: true,
      }}
    >
      {renderDrawerScreens(drawerNavigation)}
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  drawerStyle: {
    backgroundColor: glassColors.surfaceStrong,
    borderTopRightRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    borderRightWidth: 1,
    borderRightColor: glassColors.highlight,
    overflow: 'hidden',
  },
  drawerRoot: {
    flex: 1,
    backgroundColor: glassColors.surfaceStrong,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  brandAvatar: {
    borderRadius: radius.sm,
  },
  brandTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  drawerScrollContent: {
    flexGrow: 1,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
  sectionBlock: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    color: colors.textDisabled,
    letterSpacing: 1,
  },
  firstSectionTitle: {
    paddingTop: spacing.xs,
  },
  menuRow: {
    minHeight: sizing.buttonMd,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.xs,
    borderRadius: radius.md,
  },
  menuRowActive: {
    backgroundColor: glassColors.greenTint,
    borderRadius: radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    ...shadows.glass,
  },
  menuRowPressed: {
    backgroundColor: glassColors.iosFill,
    borderRadius: radius.full,
  },
  flexLabel: {
    flex: 1,
    minWidth: 0,
  },
  footerSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: glassColors.border,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: glassColors.border,
    borderTopColor: glassColors.highlight,
    backgroundColor: glassColors.surfaceSubtle,
  },
  userMeta: {
    flex: 1,
    minWidth: 0,
  },
});

export default MainDrawer;
