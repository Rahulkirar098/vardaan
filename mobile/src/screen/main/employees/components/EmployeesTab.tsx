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
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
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
          {employees.map(emp => {
            const fullName = getEmployeeFullName(emp);
            const isActive = emp.employmentStatus === 'ACTIVE';
            const isSelf = isSelfEmployee(emp, currentUser);
            const roleLabel = emp.userId ? 'Employee' : 'No Login';
            const avatarUri =
              emp.avatarUrl || emp.avatar || emp.profileImage || null;
            const genderLabel = emp.gender
              ? emp.gender.charAt(0).toUpperCase() + emp.gender.slice(1)
              : '—';

            return (
              <AppCard
                key={emp._id}
                padding="lg"
                radius="xl"
                style={styles.cardSurface}
                testID={`employee-card-${emp._id}`}
                variant="elevated"
              >
                <View style={styles.sectionBody}>
                  <View style={styles.rowBetweenWrap}>
                    <View style={styles.rowStartCenter}>
                      <AppAvatar
                        name={fullName}
                        size="medium"
                        source={avatarUri ? { uri: avatarUri } : null}
                      />
                      <View style={styles.flexText}>
                        <AppText
                          color="textPrimary"
                          numberOfLines={1}
                          variant="h3"
                          weight="bold"
                        >
                          {fullName}
                        </AppText>
                        <AppText
                          color="textSecondary"
                          numberOfLines={1}
                          variant="bodySmall"
                        >
                          {emp.email}
                        </AppText>
                      </View>
                    </View>

                    <View style={styles.badgeRow}>
                      <AppBadge label={roleLabel} variant="neutral" />
                      <EmployeeStatusBadge
                        status={emp.employmentStatus}
                        testID={`employee-status-${emp._id}`}
                      />
                    </View>
                  </View>

                  <View style={styles.pairGrid}>
                    <View style={styles.pairTile}>
                      <AppText
                        color="textSecondary"
                        variant="caption"
                        weight="semibold"
                      >
                        EMPLOYEE ID
                      </AppText>
                      <AppText
                        color="textPrimary"
                        variant="bodySmall"
                        weight="semibold"
                      >
                        {emp.employeeId || '—'}
                      </AppText>
                    </View>

                    <View style={styles.pairTile}>
                      <AppText
                        color="textSecondary"
                        variant="caption"
                        weight="semibold"
                      >
                        POSITION
                      </AppText>
                      <AppText
                        color="textPrimary"
                        variant="bodySmall"
                        weight="semibold"
                      >
                        {emp.positionId?.name || '—'}
                      </AppText>
                    </View>

                    <View style={styles.pairTile}>
                      <AppText
                        color="textSecondary"
                        variant="caption"
                        weight="semibold"
                      >
                        GENDER
                      </AppText>
                      <AppText
                        color="textPrimary"
                        variant="bodySmall"
                        weight="semibold"
                      >
                        {genderLabel}
                      </AppText>
                    </View>

                    <View style={styles.pairTile}>
                      <AppText
                        color="textSecondary"
                        variant="caption"
                        weight="semibold"
                      >
                        JOINED
                      </AppText>
                      <AppText
                        color="textPrimary"
                        variant="bodySmall"
                        weight="semibold"
                      >
                        {emp.dateOfJoining
                          ? formatDisplayDate(emp.dateOfJoining)
                          : '—'}
                      </AppText>
                    </View>

                    {emp.lastWorkingDay ? (
                      <View style={styles.pairTile}>
                        <AppText
                          color="textSecondary"
                          variant="caption"
                          weight="semibold"
                        >
                          LAST WORKING DAY
                        </AppText>
                        <AppText
                          color="textPrimary"
                          variant="bodySmall"
                          weight="semibold"
                        >
                          {formatDisplayDate(emp.lastWorkingDay)}
                        </AppText>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.actionRow}>
                    <AppButton
                      leftIcon={
                        <AppIcon icon={Eye} size="xs" color={colors.primary} />
                      }
                      onPress={() => onViewDetails(emp)}
                      size="small"
                      testID={`employee-view-${emp._id}`}
                      title="Details"
                      variant="outline"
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
                        testID={`employee-edit-${emp._id}`}
                        title="Edit"
                        variant="outline"
                      />
                    ) : null}

                    {hasDeactivate && !isSelf ? (
                      <AppButton
                        leftIcon={
                          <AppIcon
                            icon={Power}
                            size="xs"
                            color={isActive ? colors.white : colors.primary}
                          />
                        }
                        onPress={() => onToggleStatus(emp)}
                        size="small"
                        testID={`employee-status-toggle-${emp._id}`}
                        title={isActive ? 'Deactivate' : 'Activate'}
                        variant={isActive ? 'danger' : 'secondary'}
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
