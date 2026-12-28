import React from 'react';
import { RefreshControl, View } from 'react-native';
import { Mail, Plus, Users } from 'lucide-react-native';
import {
  AppAlert,
  AppButton,
  AppCard,
  AppContainer,
  AppIcon,
  AppSkeleton,
  AppTabs,
  AppText,
  type AppTabItem,
} from '../../../components/common';
import { useAppSelector } from '../../../redux';
import {
  getEmployeeStats,
  getPositions,
  listEmployees,
  listInvitations,
  normalizeApiError,
  type EmployeeRecord,
  type EmployeeStatsData,
  type InvitationRecord,
  type PositionRecord,
} from '../../../services/api';
import { colors } from '../../../theme';
import { hasPermission, PERMISSIONS, useFocusRefetch } from '../../../utils';
import {
  EmployeeKpis,
  EmployeesTab,
  getEffectiveInvitationStatus,
  InvitationsTab,
} from './components';
import {
  EmployeeDetailsModal,
  EmployeeStatusConfirmModal,
  EditEmployeeModal,
  InvitationActionConfirmModal,
  InviteEmployeeModal,
} from './modal';
import styles from './styles';

type EmployeesSectionTab = 'employees' | 'invitations';

interface ActionFeedback {
  type: 'success' | 'error';
  message: string;
}

const DEFAULT_STATS: EmployeeStatsData = {
  total: 0,
  active: 0,
  inactive: 0,
  pendingInvitations: 0,
};

const PAGE_LIMIT = 100;

export default function EmployeesScreen() {
  const user = useAppSelector(state => state.auth.user);

  const hasCreate = hasPermission(
    PERMISSIONS.EMPLOYEE_CREATE,
    user?.role,
    user?.permissions,
  );
  const hasUpdate = hasPermission(
    PERMISSIONS.EMPLOYEE_UPDATE,
    user?.role,
    user?.permissions,
  );
  const hasDeactivate = hasPermission(
    PERMISSIONS.EMPLOYEE_DELETE,
    user?.role,
    user?.permissions,
  );

  const [activeTab, setActiveTab] =
    React.useState<EmployeesSectionTab>('employees');
  const [employees, setEmployees] = React.useState<EmployeeRecord[]>([]);
  const [rawInvitations, setRawInvitations] = React.useState<
    InvitationRecord[]
  >([]);
  const [positions, setPositions] = React.useState<PositionRecord[]>([]);
  const [stats, setStats] = React.useState<EmployeeStatsData>(DEFAULT_STATS);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [totalEmployees, setTotalEmployees] = React.useState(0);

  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('');
  const [positionFilter, setPositionFilter] = React.useState('');
  const [invitationStatusFilter, setInvitationStatusFilter] =
    React.useState('pending');
  const [invitationSearch, setInvitationSearch] = React.useState('');

  const [isInitialLoading, setIsInitialLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [actionFeedback, setActionFeedback] =
    React.useState<ActionFeedback | null>(null);

  const [isInviteOpen, setIsInviteOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<EmployeeRecord | null>(
    null,
  );
  const [detailsTarget, setDetailsTarget] =
    React.useState<EmployeeRecord | null>(null);
  const [statusTarget, setStatusTarget] =
    React.useState<EmployeeRecord | null>(null);
  const [invitationAction, setInvitationAction] = React.useState<{
    action: 'resend' | 'cancel';
    target: InvitationRecord;
  } | null>(null);

  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  React.useEffect(() => {
    if (!search) {
      setDebouncedSearch('');
      return undefined;
    }
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const hasLoadedRef = React.useRef(false);
  const didMountQueryRef = React.useRef(false);
  const latestQueryRef = React.useRef({
    page,
    search: debouncedSearch,
    statusFilter,
    positionFilter,
  });
  React.useEffect(() => {
    latestQueryRef.current = {
      page,
      search: debouncedSearch,
      statusFilter,
      positionFilter,
    };
  }, [page, debouncedSearch, statusFilter, positionFilter]);

  const fetchMetadata = React.useCallback(async () => {
    const [invRes, statRes, posRes] = await Promise.all([
      listInvitations().catch(() => ({ data: [] as InvitationRecord[] })),
      getEmployeeStats().catch(() => ({ data: DEFAULT_STATS })),
      getPositions({ status: 'active' }).catch(() => ({
        data: [] as PositionRecord[],
      })),
    ]);
    setRawInvitations(invRes.data || []);
    setStats(statRes.data || DEFAULT_STATS);
    setPositions(posRes.data || []);
  }, []);

  const fetchEmployeesList = React.useCallback(
    async (
      queryOverride?: {
        page: number;
        search: string;
        statusFilter: string;
        positionFilter: string;
      },
    ) => {
      const q = queryOverride ?? latestQueryRef.current;
      try {
        setLoadError(null);
        const empRes = await listEmployees({
          page: q.page,
          limit: PAGE_LIMIT,
          search: q.search.trim() || undefined,
          status: (q.statusFilter as 'ACTIVE' | 'INACTIVE') || undefined,
          positionId: q.positionFilter || undefined,
        });

        const empData = empRes.data;
        const fetchedEmployees = empData?.employees || empData?.data || [];
        const total =
          empData?.pagination?.total ??
          empData?.total ??
          fetchedEmployees.length;
        const nextTotalPages = Math.max(
          1,
          empData?.pagination?.totalPages ?? Math.ceil(total / PAGE_LIMIT),
        );

        if (q.page > nextTotalPages) {
          setPage(nextTotalPages);
          return;
        }

        setEmployees(fetchedEmployees);
        setTotalEmployees(total);
        setTotalPages(nextTotalPages);
        hasLoadedRef.current = true;
      } catch (error) {
        const normalized = normalizeApiError(error);
        setLoadError(normalized.message);
      }
    },
    [],
  );

  const fetchData = React.useCallback(
    async (refresh = false) => {
      if (refresh) {
        setIsRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setIsInitialLoading(true);
      }

      try {
        await Promise.all([fetchEmployeesList(), fetchMetadata()]);
      } finally {
        setIsInitialLoading(false);
        setIsRefreshing(false);
      }
    },
    [fetchEmployeesList, fetchMetadata],
  );

  const refetchEmployees = React.useCallback(() => {
    fetchData(false);
  }, [fetchData]);

  useFocusRefetch(refetchEmployees);

  React.useEffect(() => {
    if (!didMountQueryRef.current) {
      didMountQueryRef.current = true;
      return;
    }
    fetchEmployeesList({
      page,
      search: debouncedSearch,
      statusFilter,
      positionFilter,
    });
  }, [page, debouncedSearch, statusFilter, positionFilter, fetchEmployeesList]);

  const pendingInvitationsCount = React.useMemo(
    () =>
      rawInvitations.filter(
        inv => getEffectiveInvitationStatus(inv) === 'pending',
      ).length,
    [rawInvitations],
  );

  const filteredInvitations = React.useMemo(
    () =>
      rawInvitations.filter(inv => {
        const effective = getEffectiveInvitationStatus(inv);
        let statusOk = true;
        if (invitationStatusFilter === 'pending') {
          statusOk = effective === 'pending';
        } else if (invitationStatusFilter === 'expired') {
          statusOk = effective === 'expired';
        } else if (invitationStatusFilter === 'cancelled') {
          statusOk = effective === 'cancelled';
        }
        if (!statusOk) return false;

        const q = invitationSearch.trim().toLowerCase();
        if (!q) return true;
        const fullName = `${inv.firstName || ''} ${inv.lastName || ''}`.toLowerCase();
        const email = String(inv.email || '').toLowerCase();
        const pos = String(inv.positionId?.name || '').toLowerCase();
        return fullName.includes(q) || email.includes(q) || pos.includes(q);
      }),
    [invitationSearch, invitationStatusFilter, rawInvitations],
  );

  const tabItems = React.useMemo<AppTabItem[]>(
    () => [
      {
        label: `Employees (${totalEmployees || stats.total || employees.length})`,
        value: 'employees',
        icon: Users,
      },
      {
        label: `Pending Invitations (${pendingInvitationsCount})`,
        value: 'invitations',
        icon: Mail,
      },
    ],
    [employees.length, pendingInvitationsCount, stats.total, totalEmployees],
  );

  const handleActionSuccess = (message: string) => {
    setActionFeedback({ type: 'success', message });
    fetchData(true);
  };

  if (isInitialLoading && !hasLoadedRef.current && !loadError) {
    return (
      <AppContainer
        backgroundColor="background"
        contentContainerStyle={styles.scrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        scrollable
        showsVerticalScrollIndicator={false}
        testID="employees-screen"
      >
        <View style={styles.content} testID="employees-loading">
          <View style={styles.skeletonStack}>
            <AppSkeleton borderRadius="lg" height={88} />
            <AppSkeleton borderRadius="lg" height={116} />
            <AppSkeleton borderRadius="lg" height={280} />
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
            onRefresh={() => fetchData(true)}
            refreshing={isRefreshing}
            tintColor={colors.primary}
          />
        }
        scrollable
        showsVerticalScrollIndicator={false}
        testID="employees-screen"
      >
        <View style={styles.content}>
          <AppCard
            padding="lg"
            style={styles.cardSurface}
            testID="employees-header-card"
            variant="outlined"
          >
            <View style={styles.rowBetweenWrap}>
              <View style={styles.flexText}>
                <AppText variant="h2" weight="bold" color="textPrimary">
                  Employees
                </AppText>
                <AppText variant="bodySmall" color="textSecondary">
                  {"Manage your hospital's employee roster."}
                </AppText>
              </View>

              {hasCreate ? (
                <AppButton
                  leftIcon={
                    <AppIcon icon={Plus} size="xs" color={colors.white} />
                  }
                  onPress={() => setIsInviteOpen(true)}
                  size="small"
                  testID="employees-invite-button"
                  title="Invite Employee"
                  variant="primary"
                />
              ) : null}
            </View>
          </AppCard>

          {actionFeedback ? (
            <AppAlert
              message={actionFeedback.message}
              onDismiss={() => setActionFeedback(null)}
              testID="employees-feedback-alert"
              variant={actionFeedback.type}
            />
          ) : null}

          <EmployeeKpis
            pendingInvitationsCount={pendingInvitationsCount}
            stats={stats}
          />

          <View style={styles.tabsContainer}>
            <AppTabs
              fullWidth
              onChange={nextVal => setActiveTab(nextVal as EmployeesSectionTab)}
              tabs={tabItems}
              testID="employees-section-tabs"
              value={activeTab}
              variant="underline"
            />
          </View>

          {activeTab === 'employees' ? (
            <EmployeesTab
              currentUser={user}
              employees={employees}
              error={loadError}
              hasCreate={hasCreate}
              hasDeactivate={hasDeactivate}
              hasUpdate={hasUpdate}
              onClearFilters={() => {
                setSearch('');
                setStatusFilter('');
                setPositionFilter('');
                setPage(1);
              }}
              onClearSearch={() => {
                setSearch('');
                setPage(1);
              }}
              onEditEmployee={emp => setEditTarget(emp)}
              onOpenInvite={() => setIsInviteOpen(true)}
              onPageChange={setPage}
              onPositionFilterChange={nextPosition => {
                setPositionFilter(nextPosition);
                setPage(1);
              }}
              onRetry={() => fetchData(false)}
              onSearchChange={text => {
                setSearch(text);
                setPage(1);
              }}
              onStatusFilterChange={nextStatus => {
                setStatusFilter(nextStatus);
                setPage(1);
              }}
              onToggleStatus={emp => setStatusTarget(emp)}
              onViewDetails={emp => setDetailsTarget(emp)}
              page={page}
              positionFilter={positionFilter}
              positions={positions}
              search={search}
              statusFilter={statusFilter}
              totalPages={totalPages}
            />
          ) : (
            <InvitationsTab
              actionBusyId={invitationAction?.target._id ?? null}
              hasCreate={hasCreate}
              invitationStatusFilter={invitationStatusFilter}
              invitations={filteredInvitations}
              onCancelInvitation={target =>
                setInvitationAction({ action: 'cancel', target })
              }
              onOpenInvite={() => setIsInviteOpen(true)}
              onResendInvitation={target =>
                setInvitationAction({ action: 'resend', target })
              }
              onSearchChange={setInvitationSearch}
              onStatusFilterChange={setInvitationStatusFilter}
              search={invitationSearch}
            />
          )}
        </View>
      </AppContainer>

      <InviteEmployeeModal
        onClose={() => setIsInviteOpen(false)}
        onSuccess={handleActionSuccess}
        positions={positions}
        visible={isInviteOpen}
      />

      <EditEmployeeModal
        currentUser={user}
        employee={editTarget}
        onClose={() => setEditTarget(null)}
        onSuccess={handleActionSuccess}
        positions={positions}
        visible={Boolean(editTarget)}
      />

      <EmployeeDetailsModal
        employee={detailsTarget}
        onClose={() => setDetailsTarget(null)}
        visible={Boolean(detailsTarget)}
      />

      <EmployeeStatusConfirmModal
        onClose={() => setStatusTarget(null)}
        onSuccess={handleActionSuccess}
        target={statusTarget}
        visible={Boolean(statusTarget)}
      />

      <InvitationActionConfirmModal
        action={invitationAction?.action ?? null}
        onClose={() => setInvitationAction(null)}
        onSuccess={handleActionSuccess}
        target={invitationAction?.target ?? null}
        visible={Boolean(invitationAction)}
      />
    </>
  );
}
