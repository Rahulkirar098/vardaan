import React from 'react';
import { RefreshControl, View } from 'react-native';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  Mail,
  MapPin,
  RotateCcw,
  UserCheck,
} from 'lucide-react-native';
import {
  AppBadge,
  AppButton,
  AppCard,
  AppContainer,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppSearchInput,
  AppSelect,
  AppSkeleton,
  AppStatCard,
  AppText,
} from '../../../components/common';

const HOSPITAL_STATUS_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Active', value: 'active' },
  { label: 'Pending', value: 'pending' },
  { label: 'Inactive', value: 'inactive' },
];
import {
  getSuperAdminHospitalById,
  getSuperAdminHospitals,
  normalizeApiError,
  type SuperAdminHospitalRecord,
} from '../../../services/api';
import { colors } from '../../../theme';
import { formatUtcDisplayDate, useFocusRefetch } from '../../../utils';
import styles from './styles';

const formatStatusLabel = (status?: string | null): string => {
  if (!status?.trim()) {
    return 'Active';
  }
  const normalized = status.trim();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1).toLowerCase();
};

const getStatusVariant = (
  status?: string | null,
): 'success' | 'warning' | 'error' | 'neutral' => {
  const s = (status || 'active').toLowerCase();
  if (s === 'active') return 'success';
  if (s === 'pending' || s === 'setup') return 'warning';
  if (s === 'inactive' || s === 'suspended') return 'error';
  return 'neutral';
};

const formatDisplayValue = (value?: string | null, fallback = '—'): string =>
  value?.trim() || fallback;

export default function SuperAdminHospitalsScreen() {
  const [hospitals, setHospitals] = React.useState<SuperAdminHospitalRecord[]>(
    [],
  );
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('');

  const [selectedHospitalId, setSelectedHospitalId] = React.useState<
    string | null
  >(null);
  const [selectedHospital, setSelectedHospital] =
    React.useState<SuperAdminHospitalRecord | null>(null);
  const [detailsLoading, setDetailsLoading] = React.useState(false);
  const [detailsError, setDetailsError] = React.useState<string | null>(null);

  const hasLoadedRef = React.useRef(false);
  const selectedHospitalIdRef = React.useRef<string | null>(null);
  selectedHospitalIdRef.current = selectedHospitalId;

  const loadHospitals = React.useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else if (!hasLoadedRef.current) {
      setIsLoading(true);
    }

    try {
      const response = await getSuperAdminHospitals();
      const list = Array.isArray(response?.data) ? response.data : [];
      setHospitals(list);
      hasLoadedRef.current = true;
      setLoadError(null);
    } catch (error) {
      setLoadError(normalizeApiError(error).message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const loadHospitalDetails = React.useCallback(
    async (hospitalId: string, refresh = false) => {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setDetailsLoading(true);
      }
      setDetailsError(null);

      try {
        const response = await getSuperAdminHospitalById(hospitalId);
        setSelectedHospital(response?.data ?? null);
      } catch (error) {
        setDetailsError(normalizeApiError(error).message);
      } finally {
        setDetailsLoading(false);
        setIsRefreshing(false);
      }
    },
    [],
  );

  const refetchCurrentView = React.useCallback(() => {
    if (selectedHospitalIdRef.current) {
      loadHospitalDetails(selectedHospitalIdRef.current, false);
    } else {
      loadHospitals(false);
    }
  }, [loadHospitals, loadHospitalDetails]);

  useFocusRefetch(refetchCurrentView);

  const handleSelectHospital = (hospital: SuperAdminHospitalRecord) => {
    const targetId = hospital.id || hospital._id;
    if (!targetId) {
      return;
    }
    setSelectedHospitalId(targetId);
    setSelectedHospital(hospital);
    loadHospitalDetails(targetId, false);
  };

  const handleBackToHospitals = () => {
    setSelectedHospitalId(null);
    setSelectedHospital(null);
    setDetailsError(null);
  };

  const activeCount = React.useMemo(
    () =>
      hospitals.filter(h => (h?.status || 'active').toLowerCase() === 'active')
        .length,
    [hospitals],
  );

  const pendingSetupCount = Math.max(hospitals.length - activeCount, 0);

  const filteredHospitals = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    return hospitals.filter(hospital => {
      const normalizedStatus = String(
        hospital?.status || 'active',
      ).toLowerCase();
      let statusOk = true;
      if (statusFilter === 'active') {
        statusOk = normalizedStatus === 'active';
      } else if (statusFilter === 'pending') {
        statusOk = normalizedStatus === 'pending' || normalizedStatus === 'setup';
      } else if (statusFilter === 'inactive') {
        statusOk =
          normalizedStatus === 'inactive' || normalizedStatus === 'suspended';
      }
      if (!statusOk) return false;

      if (!query) return true;
      const admin = hospital?.createdBy;
      return [hospital?.name, hospital?.code, admin?.name, admin?.email]
        .filter(Boolean)
        .some(value => String(value).toLowerCase().includes(query));
    });
  }, [hospitals, search, statusFilter]);

  const hasFilters = Boolean(search.trim() || statusFilter);

  if (selectedHospitalId) {
    const contact = selectedHospital?.contact;
    const address = selectedHospital?.address;
    const admin = selectedHospital?.createdBy;

    const cityState =
      [address?.city?.trim(), address?.state?.trim()]
        .filter(Boolean)
        .join(', ') || '—';
    const countryPin =
      [address?.country?.trim() || 'India', address?.pincode?.trim()]
        .filter(Boolean)
        .join(', ') || '—';

    return (
      <AppContainer
        backgroundColor="background"
        contentContainerStyle={styles.scrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={() => loadHospitalDetails(selectedHospitalId, true)}
            refreshing={isRefreshing}
            tintColor={colors.primary}
          />
        }
        scrollable
        showsVerticalScrollIndicator={false}
        testID="super-admin-hospital-details-screen"
      >
        <View style={styles.content}>
          <AppButton
            leftIcon={<AppIcon color={colors.primary} icon={ArrowLeft} size="sm" />}
            onPress={handleBackToHospitals}
            size="small"
            testID="super-admin-back-to-hospitals"
            title="Back to Hospitals"
            variant="text"
          />

          {detailsLoading && !selectedHospital ? (
            <View style={styles.skeletonStack}>
              <AppSkeleton height={110} variant="rectangular" />
              <AppSkeleton height={180} variant="rectangular" />
            </View>
          ) : detailsError && !selectedHospital ? (
            <AppErrorState
              message={detailsError}
              onRetry={() => loadHospitalDetails(selectedHospitalId, true)}
              title="Unable to Load Hospital Details"
            />
          ) : !selectedHospital ? (
            <AppEmptyState
              description="Hospital record could not be found."
              icon={<AppIcon color={colors.textDisabled} icon={Building2} size="xl" />}
              title="Hospital Not Found"
            />
          ) : (
            <>
              <AppCard
                padding="lg"
                radius="xl"
                style={styles.cardSurface}
                variant="elevated"
              >
                <View style={styles.rowBetweenWrap}>
                  <View style={styles.headerTextGroup}>
                    <AppText variant="h2" weight="bold">
                      {selectedHospital.name}
                    </AppText>
                    <AppText color="textSecondary" variant="bodySmall">
                      Hospital Code · {formatDisplayValue(selectedHospital.code, 'N/A')}
                    </AppText>
                  </View>
                  <AppBadge
                    label={formatStatusLabel(selectedHospital.status)}
                    variant={getStatusVariant(selectedHospital.status)}
                  />
                </View>
              </AppCard>

              <AppCard
                padding="lg"
                radius="xl"
                style={styles.cardSurface}
                variant="elevated"
              >
                <View style={styles.sectionBody}>
                  <View style={styles.titleIconRow}>
                    <AppIcon color={colors.primary} icon={Building2} size="sm" />
                    <AppText variant="h3" weight="bold">
                      Hospital Details
                    </AppText>
                  </View>
                  <View style={styles.infoRows}>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Hospital Name
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatDisplayValue(selectedHospital.name)}
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Code
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatDisplayValue(selectedHospital.code)}
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Registration Number
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatDisplayValue(selectedHospital.registrationNumber)}
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Status
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatStatusLabel(selectedHospital.status)}
                        </AppText>
                      </View>
                    </View>
                  </View>
                </View>
              </AppCard>

              <AppCard
                padding="lg"
                radius="xl"
                style={styles.cardSurface}
                variant="elevated"
              >
                <View style={styles.sectionBody}>
                  <View style={styles.titleIconRow}>
                    <AppIcon color={colors.primary} icon={Mail} size="sm" />
                    <AppText variant="h3" weight="bold">
                      Contact
                    </AppText>
                  </View>
                  <View style={styles.infoRows}>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Phone
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatDisplayValue(contact?.phone)}
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Email
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatDisplayValue(contact?.email)}
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Website
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatDisplayValue(contact?.website)}
                        </AppText>
                      </View>
                    </View>
                  </View>
                </View>
              </AppCard>

              <AppCard
                padding="lg"
                radius="xl"
                style={styles.cardSurface}
                variant="elevated"
              >
                <View style={styles.sectionBody}>
                  <View style={styles.titleIconRow}>
                    <AppIcon color={colors.primary} icon={MapPin} size="sm" />
                    <AppText variant="h3" weight="bold">
                      Address
                    </AppText>
                  </View>
                  <View style={styles.infoRows}>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Address Line 1
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatDisplayValue(address?.addressLine1)}
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Address Line 2
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatDisplayValue(address?.addressLine2)}
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          City / State
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {cityState}
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Country / Pincode
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {countryPin}
                        </AppText>
                      </View>
                    </View>
                  </View>
                </View>
              </AppCard>

              <AppCard
                padding="lg"
                radius="xl"
                style={styles.cardSurface}
                variant="elevated"
              >
                <View style={styles.sectionBody}>
                  <View style={styles.titleIconRow}>
                    <AppIcon color={colors.primary} icon={UserCheck} size="sm" />
                    <AppText variant="h3" weight="bold">
                      Hospital Admin
                    </AppText>
                  </View>
                  <View style={styles.infoRows}>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Name
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatDisplayValue(admin?.name)}
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Email
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatDisplayValue(admin?.email)}
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Phone
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatDisplayValue(admin?.phone)}
                        </AppText>
                      </View>
                    </View>
                    <View style={styles.infoRowTile}>
                      <View style={styles.infoRowLabel}>
                        <AppText color="textSecondary" variant="caption">
                          Status
                        </AppText>
                      </View>
                      <View style={styles.infoRowValue}>
                        <AppText variant="bodySmall" weight="semibold">
                          {formatStatusLabel(admin?.status)}
                        </AppText>
                      </View>
                    </View>
                  </View>
                </View>
              </AppCard>
            </>
          )}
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
          onRefresh={() => loadHospitals(true)}
          refreshing={isRefreshing}
          tintColor={colors.primary}
        />
      }
      scrollable
      showsVerticalScrollIndicator={false}
      testID="super-admin-hospitals-screen"
    >
      <View style={styles.content}>
        <View style={styles.headerBlock}>
          <AppText variant="h2" weight="bold">
            Hospitals
          </AppText>
          <AppText color="textSecondary" variant="bodySmall">
            Monitor hospitals across the platform.
          </AppText>
        </View>

        {isLoading ? (
          <View style={styles.skeletonStack}>
            <AppSkeleton height={96} variant="rectangular" />
            <AppSkeleton height={96} variant="rectangular" />
            <AppSkeleton height={160} variant="rectangular" />
          </View>
        ) : loadError ? (
          <AppErrorState
            message={loadError}
            onRetry={() => loadHospitals(true)}
            title="Unable to Load Hospitals"
          />
        ) : (
          <>
            <View style={styles.kpiGrid}>
              <View style={styles.kpiItem}>
                <AppStatCard
                  icon={Building2}
                  label="Total Hospitals"
                  subtitle="Registered facilities"
                  testID="super-admin-kpi-total"
                  value={hospitals.length}
                />
              </View>
              <View style={styles.kpiItem}>
                <AppStatCard
                  icon={CheckCircle2}
                  label="Active Hospitals"
                  subtitle="Currently operational"
                  testID="super-admin-kpi-active"
                  value={activeCount}
                />
              </View>
              <View style={styles.kpiItem}>
                <AppStatCard
                  icon={Clock3}
                  label="Pending Setup"
                  subtitle="Awaiting completion"
                  testID="super-admin-kpi-pending"
                  value={pendingSetupCount}
                />
              </View>
            </View>

            <AppSearchInput
              onChangeText={setSearch}
              onClear={() => setSearch('')}
              placeholder="Search hospitals, codes or admin"
              testID="super-admin-hospitals-search"
              value={search}
            />

            <View style={styles.rowBetweenWrap}>
              <View style={styles.headerTextGroup}>
                <AppSelect
                  onChange={val => setStatusFilter(val ?? '')}
                  options={HOSPITAL_STATUS_OPTIONS}
                  placeholder="All Statuses"
                  testID="super-admin-hospitals-status-filter"
                  value={statusFilter}
                />
              </View>
              {hasFilters ? (
                <AppButton
                  leftIcon={
                    <AppIcon color={colors.primary} icon={RotateCcw} size="sm" />
                  }
                  onPress={() => {
                    setSearch('');
                    setStatusFilter('');
                  }}
                  size="small"
                  testID="super-admin-hospitals-clear-filters"
                  title="Clear"
                  variant="outline"
                />
              ) : null}
            </View>

            <View style={styles.rowBetweenWrap}>
              <AppText variant="h3" weight="bold">
                All Hospitals
              </AppText>
              <AppText color="textSecondary" variant="bodySmall" weight="semibold">
                {`${filteredHospitals.length} of ${hospitals.length}`}
              </AppText>
            </View>

            {filteredHospitals.length === 0 ? (
              <AppCard padding="lg" radius="xl" style={styles.cardSurface} variant="elevated">
                <AppEmptyState
                  actionLabel={hasFilters ? 'Clear Filters' : undefined}
                  description={
                    hasFilters
                      ? 'Try a different hospital name, code, admin, or status.'
                      : 'Hospitals created by Admins will appear here.'
                  }
                  icon={<AppIcon color={colors.textDisabled} icon={Building2} size="xl" />}
                  onAction={
                    hasFilters
                      ? () => {
                          setSearch('');
                          setStatusFilter('');
                        }
                      : undefined
                  }
                  title={hasFilters ? 'No matching hospitals' : 'No hospitals found'}
                />
              </AppCard>
            ) : (
              <View style={styles.listStack}>
                {filteredHospitals.map((hospital, idx) => {
                  const rowId = hospital.id || hospital._id || String(idx);
                  const admin = hospital.createdBy;
                  return (
                    <AppCard
                      key={rowId}
                      padding="lg"
                      radius="xl"
                      style={styles.cardSurface}
                      testID={`super-admin-hospital-card-${rowId}`}
                      variant="elevated"
                    >
                      <View style={styles.sectionBody}>
                        <View style={styles.rowBetweenWrap}>
                          <View style={styles.headerTextGroup}>
                            <AppText variant="body" weight="bold">
                              {hospital.name || '—'}
                            </AppText>
                            <AppText color="textSecondary" variant="caption">
                              Code: {formatDisplayValue(hospital.code)}
                            </AppText>
                          </View>
                          <AppBadge
                            label={formatStatusLabel(hospital.status)}
                            variant={getStatusVariant(hospital.status)}
                          />
                        </View>

                        <View style={styles.pairGrid}>
                          <View style={styles.pairTile}>
                            <AppText color="textSecondary" variant="caption">
                              Hospital Admin
                            </AppText>
                            <AppText variant="bodySmall" weight="semibold">
                              {formatDisplayValue(admin?.name, 'Unknown Admin')}
                            </AppText>
                            {admin?.email ? (
                              <AppText color="textSecondary" variant="caption">
                                {admin.email}
                              </AppText>
                            ) : null}
                          </View>
                          <View style={styles.pairTile}>
                            <AppText color="textSecondary" variant="caption">
                              Created
                            </AppText>
                            <AppText variant="bodySmall" weight="semibold">
                              {hospital.createdAt
                                ? formatUtcDisplayDate(hospital.createdAt)
                                : '—'}
                            </AppText>
                          </View>
                        </View>

                        <AppButton
                          fullWidth
                          leftIcon={<AppIcon color={colors.primary} icon={Eye} size="sm" />}
                          onPress={() => handleSelectHospital(hospital)}
                          size="small"
                          testID={`super-admin-view-hospital-${rowId}`}
                          title="View Details"
                          variant="secondary"
                        />
                      </View>
                    </AppCard>
                  );
                })}
              </View>
            )}
          </>
        )}
      </View>
    </AppContainer>
  );
}
