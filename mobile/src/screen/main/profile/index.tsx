import React from 'react';
import { Linking, RefreshControl, View } from 'react-native';
import {
  ExternalLink,
  FileText,
  Info,
  Pencil,
  ShieldCheck,
} from 'lucide-react-native';
import { navigate } from '../../../navigation/navigationRef';
import { routes } from '../../../navigation/routes';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppContainer,
  AppDivider,
  AppErrorState,
  AppIcon,
  AppInput,
  AppSkeleton,
  AppText,
} from '../../../components/common';
import { useAppDispatch, useAppSelector, type User } from '../../../redux';
import { updateAuthUser } from '../../../redux/reducer/auth';
import {
  getCurrentUser,
  normalizeApiError,
  PUBLIC_WEB_URLS,
  type AuthUserRole,
} from '../../../services/api';
import { colors } from '../../../theme';
import {
  formatUtcDisplayDate,
  getAccessibleModules,
  useFocusRefetch,
} from '../../../utils';
import { EditProfileModal, type ProfileModalTab } from './modal';
import styles from './styles';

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

function ProfileScreen() {
  const dispatch = useAppDispatch();
  const reduxUser = useAppSelector(state => state.auth.user);

  const reduxUserRef = React.useRef(reduxUser);
  reduxUserRef.current = reduxUser;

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
      } else if (!reduxUserRef.current) {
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
    [dispatch],
  );

  const refetchProfile = React.useCallback(() => {
    fetchProfile(false);
  }, [fetchProfile]);

  useFocusRefetch(refetchProfile);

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
        contentContainerStyle={styles.scrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        scrollable
        showsVerticalScrollIndicator={false}
        testID="profile-screen"
      >
        <View style={styles.content} testID="profile-loading">
          <AppSkeleton borderRadius="xl" height={240} />
          <AppSkeleton borderRadius="xl" height={280} />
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
          <AppErrorState
            message={loadError}
            onRetry={() => fetchProfile(true)}
            retrying={isRefreshing}
            retryLabel="Try Again"
            testID="profile-load-error"
            title="Unable to load profile"
          />
        ) : (
          <>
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
                {formatUtcDisplayDate(profile?.dateOfJoining)}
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
                <AppInput
                  disabled
                  inputStyle={styles.disabledFieldInput}
                  label="Aadhar Card No"
                  onChangeText={() => {}}
                  testID="profile-field-aadhar"
                  value={profile?.aadharNumber?.trim() || '—'}
                />
                <AppInput
                  disabled
                  inputStyle={styles.disabledFieldInput}
                  label="Registration No"
                  onChangeText={() => {}}
                  testID="profile-field-registration"
                  value={profile?.registrationNumber?.trim() || '—'}
                />
                <AppInput
                  disabled
                  inputStyle={styles.disabledFieldInput}
                  label="Address"
                  multiline
                  numberOfLines={3}
                  onChangeText={() => {}}
                  testID="profile-field-address"
                  value={profile?.address?.trim() || '—'}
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

            <AppDivider spacing={4} />

            <View style={styles.sectionBlock}>
              <AppText color="primary" variant="h3" weight="bold">
                About, Privacy &amp; Account
              </AppText>
              <View style={styles.legalActionsRow}>
                <AppButton
                  leftIcon={
                    <AppIcon
                      icon={Info}
                      size="sm"
                      color={colors.primary}
                    />
                  }
                  onPress={() => {
                    navigate(routes.public.aboutUs);
                  }}
                  size="small"
                  testID="profile-about-us-button"
                  title="About Us"
                  variant="outline"
                />
                <AppButton
                  leftIcon={
                    <AppIcon
                      icon={ShieldCheck}
                      size="sm"
                      color={colors.primary}
                    />
                  }
                  onPress={() => {
                    navigate(routes.public.privacyPolicy);
                  }}
                  size="small"
                  testID="profile-privacy-policy-button"
                  title="Privacy Policy"
                  variant="outline"
                />
                <AppButton
                  leftIcon={
                    <AppIcon
                      icon={FileText}
                      size="sm"
                      color={colors.primary}
                    />
                  }
                  onPress={() => {
                    navigate(routes.public.termsPolicy);
                  }}
                  size="small"
                  testID="profile-terms-policy-button"
                  title="Terms & Policies"
                  variant="outline"
                />
                <AppButton
                  leftIcon={
                    <AppIcon
                      icon={ExternalLink}
                      size="sm"
                      color={colors.primary}
                    />
                  }
                  onPress={() => {
                    Linking.openURL(PUBLIC_WEB_URLS.deleteAccount).catch(
                      () => {},
                    );
                  }}
                  size="small"
                  testID="profile-delete-account-button"
                  title="Request Account Deletion"
                  variant="outline"
                />
              </View>
            </View>
          </View>
        </AppCard>
          </>
        )}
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
