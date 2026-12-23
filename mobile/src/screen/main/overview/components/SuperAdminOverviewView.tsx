import React from 'react';
import { View } from 'react-native';
import { ArrowRight, Building2, CheckCircle2, Clock3 } from 'lucide-react-native';
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppSkeleton,
  AppStatCard,
  AppText,
  type AppBadgeVariant,
} from '../../../../components/common';
import { FeatureCardHeader } from '../../../../components/features';
import { routes, type MainDrawerRouteName } from '../../../../navigation/routes';
import type { SuperAdminHospitalRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatUtcDisplayDate } from '../../../../utils';
import styles from '../styles';

export interface SuperAdminOverviewViewProps {
  hospitals: readonly SuperAdminHospitalRecord[];
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  onRetry: () => void;
  onNavigate: (routeName: MainDrawerRouteName) => void;
}

const getStatusVariant = (status?: string | null): AppBadgeVariant => {
  const s = (status || 'active').toLowerCase();
  if (s === 'active') return 'success';
  if (s === 'pending' || s === 'setup') return 'warning';
  if (s === 'inactive' || s === 'suspended') return 'error';
  return 'neutral';
};

const formatStatusLabel = (status?: string | null): string => {
  if (!status?.trim()) return 'Active';
  const s = status.trim();
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

export function SuperAdminOverviewView({
  hospitals,
  isLoading,
  isRefreshing,
  error,
  onRetry,
  onNavigate,
}: SuperAdminOverviewViewProps) {
  const totalHospitals = hospitals.length;
  const activeHospitals = hospitals.filter(
    h => (h.status || 'active').toLowerCase() === 'active',
  ).length;
  const pendingHospitals = Math.max(0, totalHospitals - activeHospitals);
  const recentHospitals = hospitals.slice(0, 5);

  if (isLoading) {
    return (
      <View style={styles.skeletonStack} testID="overview-superadmin-skeleton">
        <View style={styles.kpiGrid}>
          {[0, 1, 2].map(idx => (
            <View key={idx} style={styles.kpiItem}>
              <AppSkeleton borderRadius="lg" height={104} />
            </View>
          ))}
        </View>
        <AppSkeleton borderRadius="xl" height={220} />
      </View>
    );
  }

  return (
    <View style={styles.sectionBody} testID="overview-superadmin-view">
      {error ? (
        <AppErrorState
          message={error}
          onRetry={onRetry}
          retrying={isRefreshing}
          testID="overview-superadmin-error"
          title="Unable to load platform overview"
        />
      ) : null}

      <View style={styles.kpiGrid}>
        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={colors.primary}
            icon={Building2}
            label="Total Hospitals"
            subtitle="Registered tenants"
            testID="overview-kpi-total-hospitals"
            value={totalHospitals}
            variant="compact"
          />
        </View>

        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={colors.success}
            icon={CheckCircle2}
            label="Active Hospitals"
            subtitle="Operational tenants"
            testID="overview-kpi-active-hospitals"
            value={activeHospitals}
            variant="compact"
          />
        </View>

        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={colors.warning}
            icon={Clock3}
            label="Pending Setup"
            subtitle="Inactive or onboarding"
            testID="overview-kpi-pending-hospitals"
            value={pendingHospitals}
            variant="compact"
          />
        </View>
      </View>

      <AppCard
        padding="lg"
        radius="xl"
        style={styles.cardSurface}
        testID="overview-recent-hospitals-card"
        variant="elevated"
      >
        <View style={styles.sectionBody}>
          <FeatureCardHeader
            icon={Building2}
            rightText={`${totalHospitals} Total`}
            title="Recent Hospitals"
          />

          {recentHospitals.length === 0 ? (
            <AppEmptyState
              description="No hospitals have been onboarded yet."
              testID="overview-hospitals-empty"
              title="No Hospitals Found"
            />
          ) : (
            <View style={styles.graphList}>
              {recentHospitals.map((hospital, idx) => {
                const hospitalId = hospital._id ?? hospital.id ?? String(idx);
                const location = [hospital.address?.city, hospital.address?.state]
                  .filter(Boolean)
                  .join(', ');

                return (
                  <View key={hospitalId} style={styles.hospitalItemCard}>
                    <View style={styles.hospitalItemHeader}>
                      <View style={styles.hospitalNameGroup}>
                        <AppText
                          color="primaryDark"
                          numberOfLines={1}
                          variant="body"
                          weight="bold"
                        >
                          {hospital.name}
                        </AppText>
                        <AppText color="textSecondary" variant="caption">
                          {hospital.code || '—'}
                          {location ? ` · ${location}` : ''}
                        </AppText>
                      </View>
                      <AppBadge
                        label={formatStatusLabel(hospital.status)}
                        variant={getStatusVariant(hospital.status)}
                      />
                    </View>

                    <AppText color="textSecondary" variant="caption">
                      Admin: {hospital.createdBy?.name || '—'} · Created{' '}
                      {formatUtcDisplayDate(hospital.createdAt)}
                    </AppText>
                  </View>
                );
              })}
            </View>
          )}

          <View style={styles.actionContainer}>
            <AppButton
              onPress={() => onNavigate(routes.main.superAdminHospitals)}
              rightIcon={
                <AppIcon color={colors.primary} icon={ArrowRight} size="sm" />
              }
              size="small"
              testID="overview-manage-hospitals-button"
              title="Manage All Hospitals"
              variant="secondary"
            />
          </View>
        </View>
      </AppCard>
    </View>
  );
}

export default SuperAdminOverviewView;
