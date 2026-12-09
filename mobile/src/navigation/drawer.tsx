import React from 'react';
import {
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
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
import { logout } from '../services/api';
import { clearAuthToken } from '../services/storage';
import { colors, radius, sizing, spacing } from '../theme';
import { clamp } from '../utils/scale';
import {
  drawerNavigation,
  type DrawerRouteConfig,
} from './navigationConfig';
import { routes, type MainDrawerParamList, type MainDrawerRouteName } from './routes';

const Drawer = createDrawerNavigator<MainDrawerParamList>();

const DEFAULT_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };
const DRAWER_MIN_WIDTH = 240;
const DRAWER_MAX_WIDTH = 320;
const DRAWER_PORTRAIT_RATIO = 0.76;
const DRAWER_LANDSCAPE_RATIO = 0.42;

const ACTIVE_ROW_BG = '#E0F2FE';
const ACTIVE_ACCENT = '#0284C7';
const SECTION_LABEL_COLOR = '#94A3B8';
const USER_CARD_BG = '#FAFAFA';
const DIVIDER_SUBTLE = '#F1F5F9';

interface DrawerUiItem {
  key: string;
  label: string;
  icon: LucideIcon;
  routeName?: MainDrawerRouteName;
}

interface DrawerUiSection {
  title: string;
  items: readonly DrawerUiItem[];
}

const DRAWER_UI_SECTIONS: readonly DrawerUiSection[] = [
  {
    title: 'MAIN',
    items: [
      {
        key: routes.main.overview,
        label: 'Dashboard',
        icon: LayoutGrid,
        routeName: routes.main.overview,
      },
    ],
  },
  {
    title: 'HOSPITAL',
    items: [
      { key: 'hospital', label: 'Hospital', icon: Building },
      { key: 'structure', label: 'Hospital Structure', icon: Layers },
      { key: 'positions', label: 'Positions', icon: Briefcase },
    ],
  },
  {
    title: 'WORKFORCE',
    items: [
      { key: 'employees', label: 'Employees', icon: Users },
      { key: 'attendance', label: 'Attendance', icon: Clock },
      { key: 'leaves', label: 'Leave Management', icon: CalendarDays },
      { key: 'roster', label: 'Roster', icon: CalendarRange },
    ],
  },
  {
    title: 'ACCESS',
    items: [
      { key: 'access-management', label: 'Access Management', icon: KeyRound },
    ],
  },
  {
    title: 'ACCOUNT',
    items: [
      {
        key: routes.main.profile,
        label: 'My Profile',
        icon: CircleUserRound,
        routeName: routes.main.profile,
      },
    ],
  },
];

const getRoleLabel = (role?: string): string => {
  switch (role) {
    case 'super_admin':
      return 'Super Administrator';
    case 'admin':
      return 'Administrator';
    case 'employee':
      return 'Employee';
    default:
      return 'User';
  }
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

  const activeRouteName = state.routes[state.index]?.name;
  const activeKey = selectedUiKey ?? activeRouteName ?? routes.main.overview;
  const hospitalTitle = user?.hospitalName?.trim() || 'Hospital Workspace';
  const displayName = user?.name?.trim() || 'User';
  const userSubtitle =
    user?.positionName?.trim() || getRoleLabel(user?.role);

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
        {DRAWER_UI_SECTIONS.map((section, sectionIndex) => (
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
                    color={isSelected ? ACTIVE_ACCENT : colors.textSecondary}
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
    backgroundColor: colors.surface,
    borderTopRightRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: 'hidden',
  },
  drawerRoot: {
    flex: 1,
    backgroundColor: colors.surface,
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
    color: SECTION_LABEL_COLOR,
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
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
  },
  menuRowActive: {
    backgroundColor: ACTIVE_ROW_BG,
    borderLeftColor: ACTIVE_ACCENT,
  },
  menuRowPressed: {
    backgroundColor: colors.background,
  },
  flexLabel: {
    flex: 1,
    minWidth: 0,
  },
  footerSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: DIVIDER_SUBTLE,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: USER_CARD_BG,
  },
  userMeta: {
    flex: 1,
    minWidth: 0,
  },
});

export default MainDrawer;
