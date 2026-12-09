import React from 'react';
import { RefreshControl, View } from 'react-native';
import {
  Building2,
  CheckCircle2,
  Pencil,
  Users,
} from 'lucide-react-native';
import {
  AppAlert,
  AppBadge,
  AppButton,
  AppCard,
  AppContainer,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppSkeleton,
  AppStatCard,
  AppText,
} from '../../../components/common';
import { useAppDispatch, useAppSelector } from '../../../redux';
import { updateAuthUser } from '../../../redux/reducer/auth';
import {
  getHospitalOverview,
  getMyHospital,
  normalizeApiError,
  type HospitalOverviewStats,
  type HospitalRecord,
} from '../../../services/api';
import { colors } from '../../../theme';
import { hasPermission, PERMISSIONS, useFocusRefetch } from '../../../utils';
import {
  CreateHospitalModal,
  EditHospitalModal,
  getTimezoneDisplay,
} from './modal';
import styles from './styles';

interface ActionFeedback {
  type: 'success' | 'error';
  message: string;
}

const formatStatusLabel = (status?: string | null): string => {
  if (!status?.trim()) {
    return 'Active';
  }
  const normalized = status.trim();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1).toLowerCase();
};

const formatDisplayValue = (value?: string | null, fallback = '—'): string =>
  value?.trim() || fallback;

export default function HospitalScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);

  const isAdmin = user?.role === 'admin';
  const canEditHospital = hasPermission(
    PERMISSIONS.HOSPITAL_UPDATE,
    user?.role,
    user?.permissions,
  );

  const [hospital, setHospital] = React.useState<HospitalRecord | null>(null);
  const [stats, setStats] = React.useState<HospitalOverviewStats | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [actionFeedback, setActionFeedback] =
    React.useState<ActionFeedback | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);

  const hasLoadedRef = React.useRef(false);

  const loadHospital = React.useCallback(
    async (refresh = false) => {
      if (refresh) {
        setIsRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setIsLoading(true);
      }

      try {
        if (isAdmin) {
          const response = await getHospitalOverview();
          const nextHospital = response.data?.hospital ?? null;
          setHospital(nextHospital);
          setStats(response.data?.stats ?? null);
          if (nextHospital?.name?.trim()) {
            dispatch(updateAuthUser({ hospitalName: nextHospital.name.trim() }));
          }
        } else {
          const response = await getMyHospital();
          const nextHospital = response.data ?? null;
          setHospital(nextHospital);
          setStats(null);
          if (nextHospital?.name?.trim()) {
            dispatch(updateAuthUser({ hospitalName: nextHospital.name.trim() }));
          }
        }
        hasLoadedRef.current = true;
        setLoadError(null);
      } catch (error) {
        const normalized = normalizeApiError(error);
        if (normalized.statusCode === 404) {
          setHospital(null);
          setStats(null);
          hasLoadedRef.current = true;
          setLoadError(null);
        } else {
          setLoadError(normalized.message);
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [dispatch, isAdmin],
  );

  const refetchHospital = React.useCallback(() => {
    loadHospital(false);
  }, [loadHospital]);

  useFocusRefetch(refetchHospital);

  const handleModalSuccess = (
    message: string,
    savedHospital?: HospitalRecord | null,
  ) => {
    setActionFeedback({ type: 'success', message });
    if (savedHospital) {
      setHospital(savedHospital);
      if (savedHospital.name?.trim()) {
        dispatch(updateAuthUser({ hospitalName: savedHospital.name.trim() }));
      }
    }
    loadHospital(true);
  };

  const workforceCount =
    stats?.totalEmployees ?? stats?.employeeCount ?? stats?.hrCount ?? 0;
  const activeWorkforceSubtitle =
    stats?.activeEmployees != null
      ? `${stats.activeEmployees} active`
      : 'Assigned staff';
  const isInactive = hospital?.status?.toLowerCase() === 'inactive';
  const statusLabel = formatStatusLabel(hospital?.status);

  const locationDisplay = React.useMemo(() => {
    if (!hospital?.address) {
      return 'Not provided';
    }
    const cityState = [hospital.address.city, hospital.address.state]
      .filter(part => Boolean(part?.trim()))
      .join(', ');
    return cityState || 'Not provided';
  }, [hospital]);

  const streetAddressDisplay = React.useMemo(() => {
    if (!hospital?.address) {
      return '';
    }
    const { addressLine1, addressLine2, country, pincode } = hospital.address;
    return [addressLine1, addressLine2, country, pincode]
      .filter(part => Boolean(part?.trim()))
      .join(', ');
  }, [hospital]);

  const infoItems = React.useMemo(() => {
    if (!hospital) {
      return [];
    }
    const items = [
      { label: 'Hospital Name', value: formatDisplayValue(hospital.name) },
      { label: 'Hospital Code', value: formatDisplayValue(hospital.code) },
      {
        label: 'Registration No.',
        value: formatDisplayValue(hospital.registrationNumber),
      },
      {
        label: 'Timezone',
        value: getTimezoneDisplay(hospital.timezone),
      },
      { label: 'Phone', value: formatDisplayValue(hospital.contact?.phone) },
      { label: 'Email', value: formatDisplayValue(hospital.contact?.email) },
      {
        label: 'Website',
        value: formatDisplayValue(hospital.contact?.website),
      },
      { label: 'Location', value: locationDisplay },
    ];
    if (streetAddressDisplay) {
      items.push({ label: 'Address', value: streetAddressDisplay });
    }
    return items;
  }, [hospital, locationDisplay, streetAddressDisplay]);

  if (isLoading && !hospital && !loadError) {
    return (
      <AppContainer
        backgroundColor="background"
        contentContainerStyle={styles.scrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        scrollable
        showsVerticalScrollIndicator={false}
        testID="hospital-screen"
      >
        <View style={styles.content} testID="hospital-loading">
          <View style={styles.skeletonStack}>
            <AppSkeleton borderRadius="lg" height={88} />
            <AppSkeleton borderRadius="lg" height={116} />
            <AppSkeleton borderRadius="lg" height={320} />
          </View>
        </View>
      </AppContainer>
    );
  }

  return (
    <>
      <AppContainer
        backgroundColor="background"
        contentContainerStyle={styles.scrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={() => loadHospital(true)}
            refreshing={isRefreshing}
            tintColor={colors.primary}
          />
        }
        scrollable
        showsVerticalScrollIndicator={false}
        testID="hospital-screen"
      >
        <View style={styles.content}>
          <AppCard
            padding="lg"
            style={styles.cardSurface}
            testID="hospital-header-card"
            variant="outlined"
          >
            <View style={styles.rowBetweenWrap}>
              <View style={styles.headerTextGroup}>
                <AppText variant="h2" weight="bold" color="textPrimary">
                  Hospital Profile
                </AppText>
                <AppText variant="bodySmall" color="textSecondary">
                  {canEditHospital
                    ? 'Manage your hospital information, location, and registration details.'
                    : 'View your hospital profile and information.'}
                </AppText>
              </View>

              {canEditHospital && hospital ? (
                <AppButton
                  leftIcon={
                    <AppIcon icon={Pencil} size="xs" color={colors.white} />
                  }
                  onPress={() => setIsEditModalOpen(true)}
                  size="small"
                  testID="hospital-edit-button"
                  title="Edit Hospital"
                  variant="primary"
                />
              ) : null}
            </View>
          </AppCard>

          {actionFeedback ? (
            <AppAlert
              message={actionFeedback.message}
              onDismiss={() => setActionFeedback(null)}
              testID="hospital-feedback-alert"
              variant={actionFeedback.type}
            />
          ) : null}

          {loadError ? (
            <AppCard
              padding="lg"
              style={styles.cardSurface}
              variant="outlined"
            >
              <AppErrorState
                message={loadError}
                onRetry={() => loadHospital(false)}
                retryLabel="Retry"
                testID="hospital-error-state"
                title="Unable to load hospital profile"
              />
            </AppCard>
          ) : !hospital ? (
            <AppCard
              padding="lg"
              style={styles.cardSurface}
              variant="outlined"
            >
              <AppEmptyState
                actionLabel={canEditHospital ? 'Create Hospital' : undefined}
                description={
                  canEditHospital
                    ? 'Add your hospital profile to unlock attendance, leaves, and roster workflows.'
                    : 'Your account is not linked to a hospital yet. Please contact your hospital administrator.'
                }
                icon={
                  <AppIcon icon={Building2} size="xl" color={colors.primary} />
                }
                onAction={
                  canEditHospital ? () => setIsCreateModalOpen(true) : undefined
                }
                testID="hospital-empty-state"
                title={
                  canEditHospital
                    ? 'Set up your hospital'
                    : 'No hospital assigned'
                }
              />
            </AppCard>
          ) : (
            <>
              {isAdmin && stats ? (
                <View style={styles.kpiGrid} testID="hospital-kpi-grid">
                  <View style={styles.kpiItem}>
                    <AppStatCard
                      accentColor="primary"
                      icon={Users}
                      label="Workforce"
                      subtitle={activeWorkforceSubtitle}
                      testID="hospital-kpi-workforce"
                      value={workforceCount}
                      variant="compact"
                    />
                  </View>
                  <View style={styles.kpiItem}>
                    <AppStatCard
                      accentColor={isInactive ? 'error' : 'success'}
                      icon={CheckCircle2}
                      label="Status"
                      subtitle={hospital.code || 'Facility'}
                      testID="hospital-kpi-status"
                      value={statusLabel}
                      variant="compact"
                    />
                  </View>
                </View>
              ) : null}

              <AppCard
                padding="lg"
                style={styles.cardSurface}
                testID="hospital-info-card"
                variant="outlined"
              >
                <View style={styles.sectionBody}>
                  <View style={styles.rowBetweenWrap}>
                    <View style={styles.titleIconRow}>
                      <AppIcon
                        icon={Building2}
                        size="sm"
                        color={colors.primary}
                      />
                      <AppText
                        variant="h3"
                        weight="semibold"
                        color="textPrimary"
                      >
                        Hospital Information
                      </AppText>
                    </View>
                    <AppBadge
                      label={statusLabel}
                      showDot
                      testID="hospital-status-badge"
                      variant={isInactive ? 'error' : 'success'}
                    />
                  </View>

                  <View style={styles.infoRows}>
                    {infoItems.map(item => (
                      <View key={item.label} style={styles.infoRowTile}>
                        <AppText
                          color="textSecondary"
                          style={styles.infoRowLabel}
                          variant="bodySmall"
                          weight="medium"
                        >
                          {item.label}
                        </AppText>
                        <AppText
                          color="textPrimary"
                          style={styles.infoRowValue}
                          variant="bodySmall"
                          weight="semibold"
                        >
                          {item.value}
                        </AppText>
                      </View>
                    ))}
                  </View>
                </View>
              </AppCard>
            </>
          )}
        </View>
      </AppContainer>

      {canEditHospital ? (
        <>
          <CreateHospitalModal
            onClose={() => setIsCreateModalOpen(false)}
            onSuccess={handleModalSuccess}
            visible={isCreateModalOpen}
          />
          <EditHospitalModal
            hospital={hospital}
            onClose={() => setIsEditModalOpen(false)}
            onSuccess={handleModalSuccess}
            visible={isEditModalOpen}
          />
        </>
      ) : null}
    </>
  );
}
