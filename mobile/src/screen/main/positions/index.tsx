import React from 'react';
import { RefreshControl, View } from 'react-native';
import { Briefcase, Pencil, Plus, Power, RotateCcw } from 'lucide-react-native';
import {
  AppAlert,
  AppBadge,
  AppButton,
  AppCard,
  AppContainer,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppPagination,
  AppSearchInput,
  AppSelect,
  AppSkeleton,
  AppText,
} from '../../../components/common';

const POSITION_STATUS_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];

const POSITION_ROSTER_OPTIONS = [
  { label: 'All Schedule Models', value: '' },
  { label: 'Roster Eligible', value: 'eligible' },
  { label: 'Fixed Schedule', value: 'fixed' },
];

const PAGE_LIMIT = 10;
import { useAppSelector } from '../../../redux';
import {
  getPositions,
  normalizeApiError,
  type PositionRecord,
} from '../../../services/api';
import { colors } from '../../../theme';
import { hasPermission, PERMISSIONS, useFocusRefetch } from '../../../utils';
import {
  formatScheduleSummary,
  PositionKpis,
  PositionStatusBadge,
  RosterEligibilityBadge,
} from './components';
import {
  CreatePositionModal,
  EditPositionModal,
  PositionStatusConfirmModal,
} from './modal';
import styles from './styles';

interface ActionFeedback {
  type: 'success' | 'error';
  message: string;
}

export default function PositionsScreen() {
  const user = useAppSelector(state => state.auth.user);

  const canCreate = hasPermission(
    PERMISSIONS.POSITION_CREATE,
    user?.role,
    user?.permissions,
  );
  const canUpdate =
    hasPermission(
      PERMISSIONS.POSITION_UPDATE,
      user?.role,
      user?.permissions,
    ) ||
    hasPermission(
      PERMISSIONS.POSITION_SCHEDULE_MANAGE,
      user?.role,
      user?.permissions,
    );

  const [positions, setPositions] = React.useState<PositionRecord[]>([]);
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('');
  const [rosterFilter, setRosterFilter] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [actionFeedback, setActionFeedback] =
    React.useState<ActionFeedback | null>(null);

  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<PositionRecord | null>(
    null,
  );
  const [statusTarget, setStatusTarget] = React.useState<PositionRecord | null>(
    null,
  );

  const hasLoadedRef = React.useRef(false);

  const fetchPositions = React.useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else if (!hasLoadedRef.current) {
      setIsLoading(true);
    }

    try {
      setLoadError(null);
      const response = await getPositions();
      const list = Array.isArray(response.data) ? response.data : [];
      setPositions(list);
      hasLoadedRef.current = true;
    } catch (error) {
      const normalized = normalizeApiError(error);
      setLoadError(normalized.message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  const refetchPositions = React.useCallback(() => {
    fetchPositions(false);
  }, [fetchPositions]);

  useFocusRefetch(refetchPositions);

  const stats = React.useMemo(() => {
    const active = positions.filter(p => p.status === 'active').length;
    return {
      total: positions.length,
      active,
      inactive: positions.length - active,
    };
  }, [positions]);

  const filteredPositions = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    return positions.filter(pos => {
      const matchesSearch =
        !query || String(pos.name || '').toLowerCase().includes(query);
      const matchesStatus =
        !statusFilter || String(pos.status || '').toLowerCase() === statusFilter;
      const matchesRoster =
        !rosterFilter ||
        (rosterFilter === 'eligible'
          ? Boolean(pos.rosterEligible)
          : !pos.rosterEligible);
      return matchesSearch && matchesStatus && matchesRoster;
    });
  }, [positions, search, statusFilter, rosterFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPositions.length / PAGE_LIMIT));
  const paginatedPositions = React.useMemo(() => {
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * PAGE_LIMIT;
    return filteredPositions.slice(start, start + PAGE_LIMIT);
  }, [filteredPositions, page, totalPages]);

  const hasFilters = Boolean(search.trim() || statusFilter || rosterFilter);
  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setRosterFilter('');
    setPage(1);
  };

  const handleActionSuccess = (message: string) => {
    setActionFeedback({ type: 'success', message });
    fetchPositions(true);
  };

  if (isLoading && !hasLoadedRef.current && !loadError) {
    return (
      <AppContainer
        backgroundColor="background"
        contentContainerStyle={styles.scrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        scrollable
        showsVerticalScrollIndicator={false}
        testID="positions-screen"
      >
        <View style={styles.content} testID="positions-loading">
          <View style={styles.skeletonStack}>
            <AppSkeleton borderRadius="lg" height={88} />
            <AppSkeleton borderRadius="lg" height={116} />
            <AppSkeleton borderRadius="lg" height={240} />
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
            onRefresh={() => fetchPositions(true)}
            refreshing={isRefreshing}
            tintColor={colors.primary}
          />
        }
        scrollable
        showsVerticalScrollIndicator={false}
        testID="positions-screen"
      >
        <View style={styles.content}>
          <AppCard
            padding="lg"
            style={styles.cardSurface}
            testID="positions-header-card"
            variant="outlined"
          >
            <View style={styles.rowBetweenWrap}>
              <View style={styles.flexText}>
                <AppText color="textPrimary" variant="h2" weight="bold">
                  Position Master
                </AppText>
                <AppText color="textSecondary" variant="bodySmall">
                  Manage employee positions and designations across the
                  hospital.
                </AppText>
              </View>

              {canCreate ? (
                <AppButton
                  leftIcon={
                    <AppIcon icon={Plus} size="xs" color={colors.white} />
                  }
                  onPress={() => setIsAddOpen(true)}
                  size="small"
                  testID="positions-add-button"
                  title="Add Position"
                  variant="primary"
                />
              ) : null}
            </View>
          </AppCard>

          {actionFeedback ? (
            <AppAlert
              message={actionFeedback.message}
              onDismiss={() => setActionFeedback(null)}
              testID="positions-feedback-alert"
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
                onRetry={() => fetchPositions(false)}
                retryLabel="Retry"
                testID="positions-error-state"
                title="Unable to load positions"
              />
            </AppCard>
          ) : (
            <>
              <PositionKpis
                active={stats.active}
                inactive={stats.inactive}
                total={stats.total}
              />

              {positions.length > 0 ? (
                <AppCard
                  padding="lg"
                  style={styles.cardSurface}
                  variant="outlined"
                >
                  <View style={styles.sectionBody}>
                    <AppSearchInput
                      debounceMs={200}
                      onChangeText={text => {
                        setSearch(text);
                        setPage(1);
                      }}
                      onClear={() => {
                        setSearch('');
                        setPage(1);
                      }}
                      placeholder="Search positions by name..."
                      testID="positions-search-input"
                      value={search}
                    />
                    <View style={styles.rowBetweenWrap}>
                      <View style={styles.flexText}>
                        <AppSelect
                          onChange={val => {
                            setStatusFilter(val ?? '');
                            setPage(1);
                          }}
                          options={POSITION_STATUS_OPTIONS}
                          placeholder="All Statuses"
                          testID="positions-status-filter"
                          value={statusFilter}
                        />
                      </View>
                      <View style={styles.flexText}>
                        <AppSelect
                          onChange={val => {
                            setRosterFilter(val ?? '');
                            setPage(1);
                          }}
                          options={POSITION_ROSTER_OPTIONS}
                          placeholder="All Schedule Models"
                          testID="positions-roster-filter"
                          value={rosterFilter}
                        />
                      </View>
                      {hasFilters ? (
                        <AppButton
                          leftIcon={
                            <AppIcon
                              color={colors.primary}
                              icon={RotateCcw}
                              size="sm"
                            />
                          }
                          onPress={clearFilters}
                          size="small"
                          testID="positions-clear-filters"
                          title="Clear"
                          variant="outline"
                        />
                      ) : null}
                    </View>
                  </View>
                </AppCard>
              ) : null}

              {filteredPositions.length === 0 ? (
                <AppCard
                  padding="lg"
                  style={styles.cardSurface}
                  variant="outlined"
                >
                  <AppEmptyState
                    actionLabel={
                      hasFilters
                        ? 'Clear Filters'
                        : canCreate
                          ? 'Add Position'
                          : undefined
                    }
                    description={
                      hasFilters
                        ? 'No positions match your search or filter criteria.'
                        : 'Start by adding your first hospital position.'
                    }
                    icon={
                      <AppIcon
                        icon={Briefcase}
                        size="xl"
                        color={colors.primary}
                      />
                    }
                    onAction={
                      hasFilters
                        ? clearFilters
                        : canCreate
                          ? () => setIsAddOpen(true)
                          : undefined
                    }
                    testID="positions-empty-state"
                    title={
                      hasFilters ? 'No Matching Positions' : 'No Positions Found'
                    }
                  />
                </AppCard>
              ) : (
                <View style={styles.sectionBody}>
                  {paginatedPositions.map(pos => {
                    const isActive = pos.status !== 'inactive';
                    const mods = pos.defaultModules || [];

                    return (
                      <AppCard
                        key={pos._id}
                        padding="lg"
                        radius="xl"
                        style={styles.cardSurface}
                        testID={`position-card-${pos._id}`}
                        variant="elevated"
                      >
                        <View style={styles.sectionBody}>
                          <View style={styles.rowBetweenWrap}>
                            <View style={styles.flexText}>
                              <AppText
                                color="textPrimary"
                                variant="h3"
                                weight="bold"
                              >
                                {pos.name}
                              </AppText>
                            </View>

                            <View style={styles.badgeRow}>
                              <RosterEligibilityBadge
                                eligible={Boolean(pos.rosterEligible)}
                              />
                              <PositionStatusBadge
                                status={pos.status}
                                testID={`position-status-${pos._id}`}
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
                                DEFAULT MODULES
                              </AppText>
                              {mods.length > 0 ? (
                                <View style={styles.badgeRow}>
                                  {mods.map(mod => (
                                    <AppBadge
                                      key={mod}
                                      label={mod.toUpperCase()}
                                      variant="info"
                                    />
                                  ))}
                                </View>
                              ) : (
                                <AppText color="textSecondary" variant="bodySmall">
                                  None
                                </AppText>
                              )}
                            </View>
                          </View>

                          <View style={styles.scheduleSummaryTile}>
                            <AppText
                              color="textSecondary"
                              variant="caption"
                              weight="semibold"
                            >
                              WORK SCHEDULE
                            </AppText>
                            <AppText
                              color={pos.rosterEligible ? 'info' : 'textPrimary'}
                              variant="bodySmall"
                              weight="semibold"
                            >
                              {pos.rosterEligible
                                ? 'Roster Assignments'
                                : formatScheduleSummary(pos.workSchedule)}
                            </AppText>
                          </View>

                          {canUpdate ? (
                            <View style={styles.actionRow}>
                              <AppButton
                                leftIcon={
                                  <AppIcon
                                    icon={Pencil}
                                    size="xs"
                                    color={colors.primary}
                                  />
                                }
                                onPress={() => setEditTarget(pos)}
                                size="small"
                                testID={`position-edit-${pos._id}`}
                                title="Edit"
                                variant="outline"
                              />
                              <AppButton
                                leftIcon={
                                  <AppIcon
                                    icon={Power}
                                    size="xs"
                                    color={
                                      isActive ? colors.white : colors.primary
                                    }
                                  />
                                }
                                onPress={() => setStatusTarget(pos)}
                                size="small"
                                testID={`position-status-toggle-${pos._id}`}
                                title={isActive ? 'Deactivate' : 'Activate'}
                                variant={isActive ? 'danger' : 'secondary'}
                              />
                            </View>
                          ) : null}
                        </View>
                      </AppCard>
                    );
                  })}

                  {totalPages > 1 ? (
                    <AppPagination
                      currentPage={Math.min(page, totalPages)}
                      onPageChange={setPage}
                      size="small"
                      testID="positions-pagination"
                      totalPages={totalPages}
                    />
                  ) : null}
                </View>
              )}
            </>
          )}
        </View>
      </AppContainer>

      <CreatePositionModal
        onClose={() => setIsAddOpen(false)}
        onSuccess={handleActionSuccess}
        visible={isAddOpen}
      />

      <EditPositionModal
        onClose={() => setEditTarget(null)}
        onSuccess={handleActionSuccess}
        position={editTarget}
        visible={Boolean(editTarget)}
      />

      <PositionStatusConfirmModal
        onClose={() => setStatusTarget(null)}
        onSuccess={handleActionSuccess}
        position={statusTarget}
        visible={Boolean(statusTarget)}
      />
    </>
  );
}
