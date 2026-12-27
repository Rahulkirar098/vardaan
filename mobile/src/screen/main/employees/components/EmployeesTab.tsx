import React from 'react';
import { View } from 'react-native';
import {
  Eye,
  Pencil,
  Power,
  RotateCcw,
  Users,
} from 'lucide-react-native';
import {
  AppAvatar,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppIconButton,
  AppPagination,
  AppSearchInput,
  AppSelect,
  AppText,
} from '../../../../components/common';
import type { User } from '../../../../redux';
import type { EmployeeRecord, PositionRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatDisplayDate } from '../../../../utils';
import styles from '../styles';
import {
  EMPLOYEE_STATUS_FILTER_OPTIONS,
  EmployeeStatusBadge,
  getEmployeeFullName,
  isSelfEmployee,
} from './EmployeeStatusBadge';

const AVATAR_TONES = [
  { bg: '#E0E7FF', text: 'primary' },
  { bg: '#D1FAE5', text: 'success' },
  { bg: '#FCE7F3', text: 'error' },
] as const;

export interface EmployeesTabProps {
  employees: readonly EmployeeRecord[];
  positions?: readonly PositionRecord[];
  page: number;
  totalPages: number;
  search: string;
  statusFilter: string;
  positionFilter?: string;
  error: string | null;
  currentUser: User | null;
  hasCreate: boolean;
  hasUpdate: boolean;
  hasDeactivate: boolean;
  onSearchChange: (text: string) => void;
  onClearSearch: () => void;
  onStatusFilterChange: (nextStatus: string) => void;
  onPositionFilterChange?: (nextPosition: string) => void;
  onClearFilters?: () => void;
  onPageChange: (nextPage: number) => void;
  onRetry: () => void;
  onOpenInvite: () => void;
  onViewDetails: (emp: EmployeeRecord) => void;
  onEditEmployee: (emp: EmployeeRecord) => void;
  onToggleStatus: (emp: EmployeeRecord) => void;
}

export function EmployeesTab({
  employees,
  positions = [],
  page,
  totalPages,
  search,
  statusFilter,
  positionFilter = '',
  error,
  currentUser,
  hasCreate,
  hasUpdate,
  hasDeactivate,
  onSearchChange,
  onClearSearch,
  onStatusFilterChange,
  onPositionFilterChange,
  onClearFilters,
  onPageChange,
  onRetry,
  onOpenInvite,
  onViewDetails,
  onEditEmployee,
  onToggleStatus,
}: EmployeesTabProps) {
  const positionOptions = React.useMemo(
    () => [
      { label: 'All Positions', value: '' },
      ...positions.map(pos => ({ label: pos.name, value: pos._id })),
    ],
    [positions],
  );
  const hasFilters = Boolean(search || statusFilter || positionFilter);

  return (
    <View style={styles.sectionBody} testID="employees-tab-panel-list">
      <AppCard
        padding="lg"
        radius="xl"
        style={styles.cardSurface}
        variant="elevated"
      >
        <View style={styles.sectionBody}>
          <View style={styles.filterRow}>
            <View style={styles.filterControlWrap}>
              <AppSearchInput
                debounceMs={300}
                onChangeText={onSearchChange}
                onClear={onClearSearch}
                placeholder="Search employees..."
                testID="employees-search-input"
                value={search}
              />
            </View>

            <View style={styles.filterControlWrap}>
              <AppSelect
                onChange={nextVal => onStatusFilterChange(nextVal ?? '')}
                options={EMPLOYEE_STATUS_FILTER_OPTIONS}
                placeholder="All Status"
                testID="employees-status-filter-select"
                value={statusFilter}
              />
            </View>
          </View>

          <View style={styles.filterRow}>
            {onPositionFilterChange ? (
              <View style={styles.filterControlWrap}>
                <AppSelect
                  onChange={nextVal => onPositionFilterChange(nextVal ?? '')}
                  options={positionOptions}
                  placeholder="All Positions"
                  testID="employees-position-filter-select"
                  value={positionFilter}
                />
              </View>
            ) : null}
            {hasFilters && onClearFilters ? (
              <AppButton
                leftIcon={
                  <AppIcon color={colors.primary} icon={RotateCcw} size="sm" />
                }
                onPress={onClearFilters}
                size="small"
                testID="employees-clear-filters-btn"
                title="Clear"
                variant="outline"
              />
            ) : null}
          </View>
        </View>
      </AppCard>

      {error ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppErrorState
            message={error}
            onRetry={onRetry}
            retryLabel="Retry"
            testID="employees-error-state"
            title="Unable to load employees"
          />
        </AppCard>
      ) : employees.length === 0 ? (
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          variant="elevated"
        >
          <AppEmptyState
            actionLabel={hasCreate ? 'Invite Employee' : undefined}
            description={
              hasFilters
                ? 'No employees match your search or filter criteria.'
                : 'Start by inviting your first hospital employee.'
            }
            icon={<AppIcon icon={Users} size="xl" color={colors.primary} />}
            onAction={hasCreate ? onOpenInvite : undefined}
            testID="employees-empty-state"
            title="No employees found"
          />
        </AppCard>
      ) : (
        <View style={styles.sectionBody}>
          {employees.map((emp, idx) => {
            const fullName = getEmployeeFullName(emp);
            const isActive = emp.employmentStatus === 'ACTIVE';
            const isSelf = isSelfEmployee(emp, currentUser);
            const avatarUri =
              emp.avatarUrl || emp.avatar || emp.profileImage || null;
            const genderLabel = emp.gender
              ? emp.gender.charAt(0).toUpperCase() + emp.gender.slice(1)
              : '—';

            const joinedLabel = emp.dateOfJoining
              ? formatDisplayDate(emp.dateOfJoining)
              : '—';
            const avatarTone = AVATAR_TONES[idx % AVATAR_TONES.length];

            return (
              <AppCard
                key={emp._id}
                padding="md"
                radius="lg"
                style={styles.cardSurface}
                testID={`employee-card-${emp._id}`}
                variant="elevated"
              >
                <View style={styles.compactCardBody}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.cardIdentityGroup}>
                      <AppAvatar
                        backgroundColor={avatarTone.bg}
                        name={fullName}
                        size="medium"
                        source={avatarUri ? { uri: avatarUri } : null}
                        textColor={avatarTone.text}
                      />
                      <View style={styles.flexText}>
                        <AppText
                          color="textPrimary"
                          numberOfLines={1}
                          variant="body"
                          weight="bold"
                        >
                          {fullName}
                        </AppText>
                        <AppText
                          color="textSecondary"
                          numberOfLines={1}
                          variant="caption"
                        >
                          {emp.email}
                        </AppText>
                      </View>
                    </View>

                    <EmployeeStatusBadge
                      status={emp.employmentStatus}
                      testID={`employee-status-${emp._id}`}
                    />
                  </View>

                  <View style={styles.infoStrip}>
                    <View style={styles.infoCol}>
                      <AppText
                        color="textSecondary"
                        numberOfLines={1}
                        style={styles.infoLabel}
                        variant="caption"
                        weight="semibold"
                      >
                        ID
                      </AppText>
                      <AppText
                        color="textPrimary"
                        numberOfLines={1}
                        variant="caption"
                        weight="bold"
                      >
                        {emp.employeeId || '—'}
                      </AppText>
                    </View>

                    <View style={styles.infoCol}>
                      <AppText
                        color="textSecondary"
                        numberOfLines={1}
                        style={styles.infoLabel}
                        variant="caption"
                        weight="semibold"
                      >
                        POSITION
                      </AppText>
                      <AppText
                        color="textPrimary"
                        numberOfLines={1}
                        variant="caption"
                        weight="bold"
                      >
                        {emp.positionId?.name || '—'}
                      </AppText>
                    </View>

                    <View style={styles.infoCol}>
                      <AppText
                        color="textSecondary"
                        numberOfLines={1}
                        style={styles.infoLabel}
                        variant="caption"
                        weight="semibold"
                      >
                        GENDER
                      </AppText>
                      <AppText
                        color="textPrimary"
                        numberOfLines={1}
                        variant="caption"
                        weight="bold"
                      >
                        {genderLabel}
                      </AppText>
                    </View>

                    <View style={styles.infoCol}>
                      <AppText
                        color="textSecondary"
                        numberOfLines={1}
                        style={styles.infoLabel}
                        variant="caption"
                        weight="semibold"
                      >
                        JOINED
                      </AppText>
                      <AppText
                        color="textPrimary"
                        numberOfLines={1}
                        variant="caption"
                        weight="bold"
                      >
                        {joinedLabel}
                      </AppText>
                    </View>
                  </View>

                  {emp.lastWorkingDay ? (
                    <AppText color="warning" variant="caption" weight="semibold">
                      {`Last Working Day: ${formatDisplayDate(emp.lastWorkingDay)}`}
                    </AppText>
                  ) : null}

                  <View style={styles.actionButtonsRow}>
                    <AppButton
                      leftIcon={
                        <AppIcon icon={Eye} size="xs" color={colors.white} />
                      }
                      onPress={() => onViewDetails(emp)}
                      size="small"
                      style={styles.flexActionButton}
                      testID={`employee-view-${emp._id}`}
                      title="Details"
                      variant="primary"
                    />

                    {hasUpdate && isActive && !isSelf ? (
                      <AppButton
                        leftIcon={
                          <AppIcon
                            icon={Pencil}
                            size="xs"
                            color={colors.primary}
                          />
                        }
                        onPress={() => onEditEmployee(emp)}
                        size="small"
                        style={styles.flexActionButton}
                        testID={`employee-edit-${emp._id}`}
                        title="Edit"
                        variant="outline"
                      />
                    ) : null}

                    {hasDeactivate && !isSelf ? (
                      <AppIconButton
                        accessibilityLabel={isActive ? 'Deactivate' : 'Activate'}
                        dimensions={38}
                        icon={Power}
                        iconColor={isActive ? 'textSecondary' : 'primary'}
                        iconSize="sm"
                        onPress={() => onToggleStatus(emp)}
                        shape="rounded"
                        size="small"
                        style={styles.powerIconButton}
                        testID={`employee-status-toggle-${emp._id}`}
                        variant={isActive ? 'outline' : 'secondary'}
                      />
                    ) : null}
                  </View>
                </View>
              </AppCard>
            );
          })}

          {totalPages > 1 ? (
            <AppPagination
              currentPage={page}
              onPageChange={onPageChange}
              testID="employees-pagination"
              totalPages={totalPages}
            />
          ) : null}
        </View>
      )}
    </View>
  );
}
