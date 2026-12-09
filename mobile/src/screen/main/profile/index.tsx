import React from 'react';
import { RefreshControl, View } from 'react-native';
import { Pencil } from 'lucide-react-native';
import {
  AppAlert,
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppContainer,
  AppDivider,
  AppIcon,
  AppInput,
  AppLoader,
  AppText,
} from '../../../components/common';
import { useAppDispatch, useAppSelector, type User } from '../../../redux';
import { updateAuthUser } from '../../../redux/reducer/auth';
import {
  getCurrentUser,
  normalizeApiError,
  type AuthUserRole,
} from '../../../services/api';
import { colors } from '../../../theme';
import { EditProfileModal, type ProfileModalTab } from './modal';
import styles from './styles';

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const formatJoinedDate = (dateStr?: string | null): string => {
  if (!dateStr) {
    return '—';
  }
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = MONTHS_SHORT[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  return `${day} ${month} ${year}`;
};

const formatRoleTitle = (role?: AuthUserRole): string => {
  switch (role) {
    case 'super_admin':
      return 'Super Administrator';
    case 'admin':
      return 'HR Manager';
    case 'employee':
      return 'Staff';
    default:
      return 'Staff';
  }
};

const formatEmployeeCode = (profile: User | null): string => {
  if (profile?.employeeCode?.trim()) {
    return profile.employeeCode.trim();
  }
  if (profile?.employeeId?.trim()) {
    return profile.employeeId.trim().slice(-6).toUpperCase();
  }
  return '—';
};

const getAccessibleModules = (
  role?: AuthUserRole,
  userPermissions: string[] = [],
  userModules: string[] = [],
): string[] => {
  if (role === 'super_admin') {
    return ['Dashboard', 'Hospitals'];
  }

  if (role === 'admin') {
    return [
      'Dashboard',
      'Hospital',
      'Structure',
      'Positions',
      'Employees',
      'Attendance',
      'Leave Management',
      'Roster',
      'Access Management',
    ];
  }

  const modules: string[] = [];
  const effectiveModules = Array.isArray(userModules) ? userModules : [];
  const permissions = Array.isArray(userPermissions) ? userPermissions : [];
  const hasPerm = (perm: string) => permissions.includes(perm);

  if (effectiveModules.includes('core')) {
    modules.push('Dashboard');
  }
  if (hasPerm('hospital.view')) {
    modules.push('Hospital');
  }
  if (hasPerm('structure.view')) {
    modules.push('Structure');
  }
  if (hasPerm('position.view')) {
    modules.push('Positions');
  }
  if (effectiveModules.includes('hrms')) {
    if (hasPerm('employee.view')) {
      modules.push('Employees');
    }
    if (
      ['attendance.view_own', 'attendance.view', 'attendance.manage'].some(
        hasPerm,
      )
    ) {
      modules.push('Attendance');
    }
    if (
      [
        'leave.apply',
        'leave.view_own',
        'leave.view_workforce',
        'leave.view',
        'leave.approve',
        'leave.manage',
      ].some(hasPerm)
    ) {
      modules.push('Leave Management');
    }
    if (['roster.view_own', 'roster.view', 'roster.manage'].some(hasPerm)) {
      modules.push('Roster');
    }
  }
  if (hasPerm('access.view')) {
    modules.push('Access Management');
  }

  if (modules.length === 0) {
    modules.push('Dashboard');
  }

  return Array.from(new Set(modules));
};

function ProfileScreen() {
  const dispatch = useAppDispatch();
  const reduxUser = useAppSelector(state => state.auth.user);

  const [profile, setProfile] = React.useState<User | null>(reduxUser);
  const [isLoading, setIsLoading] = React.useState(!reduxUser);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);
  const [modalInitialTab, setModalInitialTab] =
    React.useState<ProfileModalTab>('details');

  React.useEffect(() => {
    if (reduxUser) {
      setProfile(prev => ({
        ...prev,
        ...reduxUser,
      }));
    }
  }, [reduxUser]);

  const fetchProfile = React.useCallback(
    async (refresh = false) => {
      if (refresh) {
        setIsRefreshing(true);
      } else if (!reduxUser) {
        setIsLoading(true);
      }

      try {
        const response = await getCurrentUser();
        if (response.data) {
          setProfile(response.data);
          dispatch(updateAuthUser(response.data));
        }
        setLoadError(null);
      } catch (error) {
        const normalized = normalizeApiError(error);
        setLoadError(normalized.message);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [dispatch, reduxUser],
  );

  React.useEffect(() => {
    fetchProfile(false);
    // Fetch fresh profile once on mount; manual refresh uses fetchProfile(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenEditModal = (initialTab: ProfileModalTab = 'details') => {
    setModalInitialTab(initialTab);
    setIsEditModalOpen(true);
  };

  const handleProfileUpdated = (updatedFields: Partial<User>) => {
    setProfile(prev =>
      prev
        ? { ...prev, ...updatedFields }
        : ({ id: updatedFields.id ?? '', ...updatedFields } as User),
    );
    dispatch(updateAuthUser(updatedFields));
  };

  const accessibleModules = React.useMemo(() => {
    if (!profile) {
      return [];
    }
    return getAccessibleModules(
      profile.role,
      profile.permissions,
      profile.modules,
    );
  }, [profile]);

  const displayName = profile?.name?.trim() || 'User';
  const displayPosition =
    profile?.positionName?.trim() || formatRoleTitle(profile?.role);
  const isActiveStatus = profile?.status !== 'inactive';
  const statusLabel = profile?.status
    ? profile.status.charAt(0).toUpperCase() + profile.status.slice(1)
    : 'Active';

  if (isLoading && !profile) {
    return (
      <AppContainer
        backgroundColor="background"
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        testID="profile-screen"
      >
        <View style={styles.loaderWrapper}>
          <AppLoader message="Loading profile..." size="large" />
        </View>
      </AppContainer>
    );
  }

  return (
    <AppContainer
      backgroundColor="background"
      contentContainerStyle={styles.scrollContent}
      edges={['left', 'right', 'bottom']}
      paddingHorizontal="lg"
      refreshControl={
        <RefreshControl
          colors={[colors.primary]}
          onRefresh={() => fetchProfile(true)}
          refreshing={isRefreshing}
          tintColor={colors.primary}
        />
      }
      scrollable
      showsVerticalScrollIndicator={false}
      testID="profile-screen"
    >
      <View style={styles.content}>
        <View style={styles.topActionRow}>
          <AppText
            color="textSecondary"
            style={styles.topSubtitle}
            variant="bodySmall"
          >
            Your personal details, account, and module access.
          </AppText>
          <AppButton
            accessibilityLabel="Edit Profile"
            leftIcon={<AppIcon color={colors.white} icon={Pencil} size="sm" />}
            onPress={() => handleOpenEditModal('details')}
            size="small"
            testID="profile-edit-button"
            title="Edit Profile"
            variant="primary"
          />
        </View>

        {loadError && !profile ? (
          <AppAlert
            message={loadError}
            testID="profile-load-error"
            variant="error"
          />
        ) : null}

        <AppCard
          padding="lg"
          radius="xl"
          style={styles.identityCard}
          testID="profile-identity-card"
          variant="elevated"
        >
          <View style={styles.identityHeader}>
            <AppAvatar
              backgroundColor="primaryDark"
              name={displayName}
              size="xlarge"
              style={styles.identityAvatar}
              testID="profile-avatar"
              textColor="white"
            />
            <AppText
              style={styles.identityName}
              testID="profile-name"
              variant="h3"
              weight="bold"
            >
              {displayName}
            </AppText>
            <AppText
              style={styles.identityPosition}
              testID="profile-position"
              variant="bodySmall"
            >
              {displayPosition}
            </AppText>
            <AppBadge
              label={statusLabel}
              style={styles.statusBadge}
              testID="profile-status-badge"
              variant={isActiveStatus ? 'success' : 'error'}
            />
          </View>

          <AppDivider spacing={20} />

          <View style={styles.metaList}>
            <View style={styles.metaRow}>
              <AppText color="textSecondary" variant="bodySmall">
                Employee ID
              </AppText>
              <AppText
                color="primary"
                style={styles.metaValue}
                testID="profile-employee-code"
                variant="bodySmall"
                weight="bold"
              >
                {formatEmployeeCode(profile)}
              </AppText>
            </View>

            <View style={styles.metaRow}>
              <AppText color="textSecondary" variant="bodySmall">
                Hospital
              </AppText>
              <AppText
                color="primary"
                numberOfLines={1}
                style={styles.metaValue}
                testID="profile-hospital-name"
                variant="bodySmall"
                weight="bold"
              >
                {profile?.hospitalName?.trim() || '—'}
              </AppText>
            </View>

            <View style={styles.metaRow}>
              <AppText color="textSecondary" variant="bodySmall">
                System Role
              </AppText>
              <AppText
                color="primary"
                style={styles.metaValue}
                testID="profile-role"
                variant="bodySmall"
                weight="bold"
              >
                {profile?.role || '—'}
              </AppText>
            </View>

            <View style={styles.metaRow}>
              <AppText color="textSecondary" variant="bodySmall">
                Joined
              </AppText>
              <AppText
                color="primary"
                style={styles.metaValue}
                testID="profile-joined-date"
                variant="bodySmall"
                weight="bold"
              >
                {formatJoinedDate(profile?.dateOfJoining)}
              </AppText>
            </View>
          </View>
        </AppCard>

        <AppCard
          padding="lg"
          radius="xl"
          testID="profile-details-card"
          variant="elevated"
        >
          <View style={styles.sectionCardContent}>
            <View style={styles.sectionBlock}>
              <AppText color="primary" variant="h3" weight="bold">
                Personal Details
              </AppText>

              <View style={styles.fieldsList}>
                <AppInput
                  disabled
                  inputStyle={styles.disabledFieldInput}
                  label="Full Name"
                  onChangeText={() => {}}
                  testID="profile-field-name"
                  value={profile?.name || ''}
                />
                <AppInput
                  disabled
                  inputStyle={styles.disabledFieldInput}
                  label="Email"
                  onChangeText={() => {}}
                  testID="profile-field-email"
                  value={profile?.email || ''}
                />
                <AppInput
                  disabled
                  inputStyle={styles.disabledFieldInput}
                  label="Phone"
                  onChangeText={() => {}}
                  testID="profile-field-phone"
                  value={profile?.phone?.trim() || '—'}
                />
              </View>
            </View>

            <AppDivider spacing={4} />

            <View style={styles.sectionBlock}>
              <AppText color="primary" variant="h3" weight="bold">
                Module Access
              </AppText>

              {accessibleModules.length === 0 ? (
                <AppText color="textSecondary" variant="bodySmall">
                  No module access assigned.
                </AppText>
              ) : (
                <View style={styles.modulesGrid} testID="profile-modules-list">
                  {accessibleModules.map(mod => (
                    <AppBadge
                      key={mod}
                      label={mod}
                      testID={`profile-module-${mod.toLowerCase().replace(/\s+/g, '-')}`}
                      variant="success"
                    />
                  ))}
                </View>
              )}
            </View>
          </View>
        </AppCard>
      </View>

      <EditProfileModal
        initialTab={modalInitialTab}
        onClose={() => setIsEditModalOpen(false)}
        onProfileUpdated={handleProfileUpdated}
        profile={profile}
        visible={isEditModalOpen}
      />
    </AppContainer>
  );
}

export default ProfileScreen;
