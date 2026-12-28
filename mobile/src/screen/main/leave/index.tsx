import React from 'react';
import { RefreshControl, type ScrollView, View } from 'react-native';
import { CalendarDays, Plus } from 'lucide-react-native';
import {
  AppAlert,
  AppButton,
  AppCard,
  AppContainer,
  AppErrorState,
  AppIcon,
  AppSkeleton,
  AppTabs,
  AppText,
  type AppTabItem,
} from '../../../components/common';
import { useAppSelector } from '../../../redux';
import {
  getHospitalLeaves,
  getLeaveCalendar,
  getLeaveStats,
  getMyLeaves,
  normalizeApiError,
  type LeaveQueryParams,
  type LeaveRecord,
  type LeaveStatsData,
} from '../../../services/api';
import { colors } from '../../../theme';
import {
  canAccessRule,
  getLocalDateKey,
  PERMISSIONS,
  useFocusRefetch,
} from '../../../utils';
import {
  getLeaveActionCapabilities,
  LeaveCalendarTab,
  LeaveKpis,
  LeaveRequestsTab,
} from './components';
import {
  ApplyLeaveModal,
  ApproveLeaveModal,
  CancelLeaveModal,
  LeaveDetailsModal,
  RejectLeaveModal,
} from './modal';
import styles from './styles';

type LeaveSectionKey = 'overview' | 'action';
type LeaveOverviewTabKey = 'my' | 'calendar';
type LeaveActionTabKey =
  | 'all'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'cancelled';
type LeaveTabKey = LeaveOverviewTabKey | LeaveActionTabKey;

interface LeaveFilterState {
  page: number;
  search: string;
  typeFilter: string;
  statusFilter: string;
  monthFilter: string;
  yearFilter: string;
}

const DEFAULT_STATS: LeaveStatsData = {
  pending: 0,
  approved: 0,
  rejected: 0,
  cancelled: 0,
  currentlyOnLeave: 0,
  total: 0,
};

const DEFAULT_FILTERS: LeaveFilterState = {
  page: 1,
  search: '',
  typeFilter: '',
  statusFilter: '',
  monthFilter: '',
  yearFilter: '',
};

const PAGE_LIMIT = 100;
const CALENDAR_LIMIT = 500;

function LeaveScreen() {
  const user = useAppSelector(state => state.auth.user);
  const currentUserId = String(user?.id ?? '');
  const currentEmployeeId = String(user?.employeeId ?? '');
  const isMountedRef = React.useRef(true);
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView> | null>(
    null,
  );

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const canApply = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['employee'],
          requiredModule: 'hrms',
          requiredPermission: PERMISSIONS.LEAVE_APPLY,
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canViewOwn = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['employee'],
          requiredModule: 'hrms',
          requiredPermission: PERMISSIONS.LEAVE_VIEW_OWN,
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canCancelOwn = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['employee'],
          requiredModule: 'hrms',
          requiredPermission: PERMISSIONS.LEAVE_CANCEL_OWN,
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canViewCalendar = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredModule: 'hrms',
          requiredAnyPermission: [
            PERMISSIONS.LEAVE_VIEW_OWN,
            PERMISSIONS.LEAVE_VIEW_WORKFORCE,
            PERMISSIONS.LEAVE_VIEW,
            PERMISSIONS.LEAVE_APPROVE,
            PERMISSIONS.LEAVE_REJECT,
            PERMISSIONS.LEAVE_MANAGE,
          ],
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canViewManagement = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredModule: 'hrms',
          requiredAnyPermission: [
            PERMISSIONS.LEAVE_VIEW_WORKFORCE,
            PERMISSIONS.LEAVE_VIEW,
            PERMISSIONS.LEAVE_APPROVE,
            PERMISSIONS.LEAVE_REJECT,
            PERMISSIONS.LEAVE_MANAGE,
          ],
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canApprove = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredModule: 'hrms',
          requiredAnyPermission: [
            PERMISSIONS.LEAVE_APPROVE,
            PERMISSIONS.LEAVE_MANAGE,
          ],
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canReject = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredModule: 'hrms',
          requiredAnyPermission: [
            PERMISSIONS.LEAVE_APPROVE,
            PERMISSIONS.LEAVE_REJECT,
            PERMISSIONS.LEAVE_MANAGE,
          ],
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canManage = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredModule: 'hrms',
          requiredPermission: PERMISSIONS.LEAVE_MANAGE,
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const [stats, setStats] = React.useState<LeaveStatsData>(DEFAULT_STATS);
  const [leaves, setLeaves] = React.useState<LeaveRecord[]>([]);
  const [totalPages, setTotalPages] = React.useState(1);
  const [calendarTruncated, setCalendarTruncated] = React.useState(false);
  const [myFilters, setMyFilters] =
    React.useState<LeaveFilterState>(DEFAULT_FILTERS);
  const [workforceFilters, setWorkforceFilters] =
    React.useState<LeaveFilterState>(DEFAULT_FILTERS);
  const [calendarPeriod, setCalendarPeriod] = React.useState<{
    year: number;
    month: number;
  }>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });
  const [selectedDateKey, setSelectedDateKey] = React.useState(() =>
    getLocalDateKey(new Date()),
  );

  const sectionTabs = React.useMemo<AppTabItem[]>(() => {
    const items: AppTabItem[] = [];
    if (canViewOwn || canViewCalendar) {
      items.push({ label: 'Leave Overview', value: 'overview' });
    }
    if (canViewManagement) {
      items.push({ label: 'Action', value: 'action' });
    }
    return items;
  }, [canViewOwn, canViewCalendar, canViewManagement]);

  const overviewSubTabs = React.useMemo<AppTabItem[]>(() => {
    const items: AppTabItem[] = [];
    if (canViewOwn) {
      items.push({ label: 'My Leave', value: 'my' });
    }
    if (canViewCalendar) {
      items.push({ label: "Who's On Leave", value: 'calendar' });
    }
    return items;
  }, [canViewOwn, canViewCalendar]);

  const actionSubTabs = React.useMemo<AppTabItem[]>(
    () => [
      { label: 'All', value: 'all' },
      { label: `Pending (${stats.pending})`, value: 'pending' },
      { label: 'Approved', value: 'approved' },
      { label: 'Rejected', value: 'rejected' },
      { label: 'Cancelled', value: 'cancelled' },
    ],
    [stats.pending],
  );

  const defaultSection: LeaveSectionKey =
    !canViewOwn && canViewManagement ? 'action' : 'overview';
  const [activeSection, setActiveSection] =
    React.useState<LeaveSectionKey>(defaultSection);
  const [overviewTab, setOverviewTab] = React.useState<LeaveOverviewTabKey>(
    canViewOwn ? 'my' : 'calendar',
  );
  const [actionTab, setActionTab] = React.useState<LeaveActionTabKey>('all');

  React.useEffect(() => {
    if (!canViewManagement && activeSection === 'action') {
      setActiveSection('overview');
    }
    if (!canViewOwn && !canViewCalendar && canViewManagement && activeSection === 'overview') {
      setActiveSection('action');
    }
    if (!canViewOwn && overviewTab === 'my' && canViewCalendar) {
      setOverviewTab('calendar');
    }
  }, [canViewManagement, canViewOwn, canViewCalendar, activeSection, overviewTab]);

  const activeTab: LeaveTabKey =
    activeSection === 'action' && canViewManagement ? actionTab : overviewTab;

  const isMyActiveTab = activeTab === 'my';
  const activeFilters = isMyActiveTab ? myFilters : workforceFilters;
  const setActiveFilters = isMyActiveTab ? setMyFilters : setWorkforceFilters;

  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = React.useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  React.useEffect(() => {
    if (!actionFeedback) return undefined;
    const timer = setTimeout(() => {
      setActionFeedback(null);
    }, 5000);
    return () => clearTimeout(timer);
  }, [actionFeedback]);

  const [isApplyModalOpen, setIsApplyModalOpen] = React.useState(false);
  const [detailsLeave, setDetailsLeave] = React.useState<LeaveRecord | null>(
    null,
  );
  const [approvingLeave, setApprovingLeave] =
    React.useState<LeaveRecord | null>(null);
  const [rejectingLeave, setRejectingLeave] =
    React.useState<LeaveRecord | null>(null);
  const [cancellingLeave, setCancellingLeave] =
    React.useState<LeaveRecord | null>(null);

  const hasLoadedRef = React.useRef(false);
  const didMountQueryRef = React.useRef(false);
  const requestSeqRef = React.useRef(0);
  const latestQueryRef = React.useRef({
    activeTab,
    month: calendarPeriod.month,
    year: calendarPeriod.year,
    page: activeFilters.page,
    search: activeFilters.search,
    typeFilter: activeFilters.typeFilter,
    myStatusFilter: activeFilters.statusFilter,
    listMonth: activeFilters.monthFilter,
    listYear: activeFilters.yearFilter,
  });
  React.useEffect(() => {
    latestQueryRef.current = {
      activeTab,
      month: calendarPeriod.month,
      year: calendarPeriod.year,
      page: activeFilters.page,
      search: activeFilters.search,
      typeFilter: activeFilters.typeFilter,
      myStatusFilter: activeFilters.statusFilter,
      listMonth: activeFilters.monthFilter,
      listYear: activeFilters.yearFilter,
    };
  }, [
    activeTab,
    calendarPeriod.month,
    calendarPeriod.year,
    activeFilters.page,
    activeFilters.search,
    activeFilters.typeFilter,
    activeFilters.statusFilter,
    activeFilters.monthFilter,
    activeFilters.yearFilter,
  ]);

  const fetchLeaveStats = React.useCallback(async () => {
    if (!canViewManagement) {
      return;
    }
    try {
      const statsRes = await getLeaveStats();
      if (isMountedRef.current && statsRes?.data?.stats) {
        setStats(statsRes.data.stats);
      }
    } catch {
      // non-blocking stats refresh
    }
  }, [canViewManagement]);

  const fetchLeavesList = React.useCallback(
    async (
      queryOverride?: {
        activeTab: LeaveTabKey;
        month: number;
        year: number;
        page: number;
        search: string;
        typeFilter: string;
        myStatusFilter: string;
        listMonth: string;
        listYear: string;
      },
    ) => {
      const seq = ++requestSeqRef.current;
      const q = queryOverride ?? latestQueryRef.current;
      const isCalendarTab = q.activeTab === 'calendar';
      const isMyLeaveTab = q.activeTab === 'my';

      let statusParam: string | undefined;
      if (isMyLeaveTab) {
        statusParam = q.myStatusFilter || undefined;
      } else {
        if (q.activeTab === 'pending') statusParam = 'pending';
        if (q.activeTab === 'approved') statusParam = 'approved';
        if (q.activeTab === 'rejected') statusParam = 'rejected';
        if (q.activeTab === 'cancelled') statusParam = 'cancelled';
      }

      const queryParams: LeaveQueryParams = isCalendarTab
        ? {
            page: 1,
            limit: CALENDAR_LIMIT,
            month: q.month,
            year: q.year,
          }
        : {
            page: q.page,
            limit: PAGE_LIMIT,
            status: statusParam,
            leaveType: q.typeFilter || undefined,
            month: q.listMonth ? Number(q.listMonth) : undefined,
            year: q.listYear ? Number(q.listYear) : undefined,
            search: q.search.trim() || undefined,
          };

      if (isCalendarTab) {
        if (!canViewCalendar) {
          if (isMountedRef.current && seq === requestSeqRef.current) {
            setLeaves([]);
            setTotalPages(1);
            setCalendarTruncated(false);
            hasLoadedRef.current = true;
          }
          return;
        }
        const calRes = await getLeaveCalendar(queryParams);
        if (!isMountedRef.current || seq !== requestSeqRef.current) return;
        const calPayload = calRes?.data;
        const calRows = calPayload?.leaves ?? calPayload?.data ?? [];
        const calTotal =
          calPayload?.pagination?.total ?? calPayload?.total ?? calRows.length;
        setLeaves(calRows);
        setTotalPages(1);
        setCalendarTruncated(calTotal > calRows.length);
        hasLoadedRef.current = true;
        return;
      }

      setCalendarTruncated(false);

      const leavesRes = isMyLeaveTab
        ? canViewOwn
          ? await getMyLeaves(queryParams)
          : null
        : canViewManagement
          ? await getHospitalLeaves(queryParams)
          : null;

      if (!isMountedRef.current || seq !== requestSeqRef.current) return;
      if (!leavesRes) {
        setLeaves([]);
        setTotalPages(1);
        hasLoadedRef.current = true;
        return;
      }

      const payload = leavesRes.data;
      const rows = payload?.leaves ?? payload?.data ?? [];
      const total = payload?.pagination?.total ?? payload?.total ?? rows.length;
      const computedPages =
        payload?.pagination?.totalPages ??
        Math.max(1, Math.ceil(total / PAGE_LIMIT));
      const safeTotalPages = Math.max(1, computedPages);

      setLeaves(rows);
      setTotalPages(safeTotalPages);
      hasLoadedRef.current = true;

      if (computedPages > 0 && q.page > safeTotalPages) {
        const updateTarget = isMyLeaveTab ? setMyFilters : setWorkforceFilters;
        updateTarget(prev => ({ ...prev, page: safeTotalPages }));
      }
    },
    [canViewCalendar, canViewManagement, canViewOwn],
  );

  const fetchLeaveData = React.useCallback(
    async (refresh = false) => {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setLoadError(null);

      try {
        const [, leavesOutcome] = await Promise.allSettled([
          fetchLeaveStats(),
          fetchLeavesList(),
        ]);

        if (!isMountedRef.current) {
          return;
        }

        if (leavesOutcome.status === 'rejected') {
          setLoadError(normalizeApiError(leavesOutcome.reason).message);
        }
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [fetchLeaveStats, fetchLeavesList],
  );

  const refetchLeaveData = React.useCallback(() => {
    fetchLeaveData(false);
  }, [fetchLeaveData]);

  useFocusRefetch(refetchLeaveData);

  React.useEffect(() => {
    if (!didMountQueryRef.current) {
      didMountQueryRef.current = true;
      return;
    }
    const seq = requestSeqRef.current + 1;
    setLoadError(null);
    setIsLoading(true);
    fetchLeavesList({
      activeTab,
      month: calendarPeriod.month,
      year: calendarPeriod.year,
      page: activeFilters.page,
      search: activeFilters.search,
      typeFilter: activeFilters.typeFilter,
      myStatusFilter: activeFilters.statusFilter,
      listMonth: activeFilters.monthFilter,
      listYear: activeFilters.yearFilter,
    })
      .catch(error => {
        if (isMountedRef.current && seq === requestSeqRef.current) {
          setLoadError(normalizeApiError(error).message);
        }
      })
      .finally(() => {
        if (isMountedRef.current && seq === requestSeqRef.current) {
          setIsLoading(false);
        }
      });
  }, [
    activeTab,
    calendarPeriod.month,
    calendarPeriod.year,
    activeFilters.page,
    activeFilters.search,
    activeFilters.typeFilter,
    activeFilters.statusFilter,
    activeFilters.monthFilter,
    activeFilters.yearFilter,
    fetchLeavesList,
  ]);

  const handleActionSuccess = React.useCallback(
    (message?: string) => {
      if (message?.trim()) {
        setActionFeedback({ type: 'success', message: message.trim() });
      }
      fetchLeaveData(false);
    },
    [fetchLeaveData],
  );

  if (
    isLoading &&
    !hasLoadedRef.current &&
    !isRefreshing &&
    leaves.length === 0 &&
    !loadError
  ) {
    return (
      <AppContainer
        backgroundColor="background"
        contentContainerStyle={styles.scrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        scrollable
        showsVerticalScrollIndicator={false}
        testID="leave-screen"
      >
        <View style={styles.content} testID="leave-loading-skeleton">
          <AppSkeleton borderRadius="xl" height={110} />
          <AppSkeleton borderRadius="xl" height={96} />
          <AppSkeleton borderRadius="xl" height={220} />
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
          onRefresh={() => fetchLeaveData(true)}
          refreshing={isRefreshing}
          tintColor={colors.primary}
        />
      }
      scrollRef={scrollRef}
      scrollable
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content} testID="leave-screen">
        <AppCard
          padding="lg"
          radius="xl"
          style={styles.cardSurface}
          testID="leave-header-card"
          variant="elevated"
        >
          <View style={styles.rowBetweenWrap}>
            <View style={styles.flexText}>
              <AppText color="primaryDark" variant="h3" weight="bold">
                Leave Management
              </AppText>
              <AppText color="textSecondary" variant="bodySmall">
                Review employee leave applications, authorize workforce
                requests, and manage personal leave history.
              </AppText>
            </View>

            {canApply ? (
              <AppButton
                leftIcon={
                  <AppIcon color={colors.white} icon={Plus} size="xs" />
                }
                onPress={() => setIsApplyModalOpen(true)}
                size="small"
                testID="leave-apply-button"
                title="Apply Leave"
                variant="primary"
              />
            ) : null}
          </View>
        </AppCard>

        {actionFeedback ? (
          <AppAlert
            message={actionFeedback.message}
            onDismiss={() => setActionFeedback(null)}
            testID="leave-action-feedback-alert"
            variant={actionFeedback.type}
          />
        ) : null}

        {canViewManagement ? <LeaveKpis stats={stats} /> : null}

        {sectionTabs.length > 0 ? (
          <>
            <View style={styles.tabsContainer}>
              <AppTabs
                onChange={nextSection => {
                  setActiveSection(nextSection as LeaveSectionKey);
                  setActionFeedback(null);
                }}
                tabs={sectionTabs}
                testID="leave-section-tabs"
                value={activeSection}
                variant="underline"
              />
            </View>

            <View style={styles.subTabsContainer}>
              <AppTabs
                onChange={nextSub => {
                  if (activeSection === 'action') {
                    setActionTab(nextSub as LeaveActionTabKey);
                    setWorkforceFilters(prev => ({ ...prev, page: 1 }));
                  } else {
                    setOverviewTab(nextSub as LeaveOverviewTabKey);
                    if (nextSub === 'my') {
                      setMyFilters(prev => ({ ...prev, page: 1 }));
                    }
                  }
                  setActionFeedback(null);
                }}
                tabs={
                  activeSection === 'action' && canViewManagement
                    ? actionSubTabs
                    : overviewSubTabs
                }
                testID={
                  activeSection === 'action' && canViewManagement
                    ? 'leave-action-tabs'
                    : 'leave-overview-tabs'
                }
                value={activeTab}
                variant="pill"
              />
            </View>

            {activeTab === 'calendar' ? (
              <LeaveCalendarTab
                canViewPending={canViewManagement}
                error={loadError}
                leaves={leaves}
                loading={isLoading}
                month={calendarPeriod.month}
                onInspectLeave={row => setDetailsLeave(row)}
                onMonthChange={(nextYear, nextMonth) =>
                  setCalendarPeriod({ year: nextYear, month: nextMonth })
                }
                onRetry={() => fetchLeaveData(false)}
                onSelectDateKey={setSelectedDateKey}
                selectedDateKey={selectedDateKey}
                truncationWarning={calendarTruncated}
                year={calendarPeriod.year}
              />
            ) : (
              <LeaveRequestsTab
                actionLoading={
                  Boolean(approvingLeave) ||
                  Boolean(rejectingLeave) ||
                  Boolean(cancellingLeave)
                }
                activeTab={activeTab}
                canApply={canApply}
                canApprove={canApprove}
                canCancelOwn={canCancelOwn}
                canManage={canManage}
                canReject={canReject}
                currentEmployeeId={currentEmployeeId}
                currentUserId={currentUserId}
                error={loadError}
                leaves={leaves}
                loading={isLoading}
                monthFilter={activeFilters.monthFilter}
                onApproveLeave={row => setApprovingLeave(row)}
                onCancelLeave={row => setCancellingLeave(row)}
                onClearFilters={() => {
                  setActiveFilters(DEFAULT_FILTERS);
                }}
                onInspectLeave={row => setDetailsLeave(row)}
                onMonthFilterChange={val => {
                  const next = val ?? '';
                  setActiveFilters(prev => ({
                    ...prev,
                    monthFilter: next,
                    yearFilter:
                      next && !prev.yearFilter
                        ? String(new Date().getFullYear())
                        : prev.yearFilter,
                    page: 1,
                  }));
                }}
                onOpenApply={() => setIsApplyModalOpen(true)}
                onPageChange={nextPage => {
                  setActiveFilters(prev => ({ ...prev, page: nextPage }));
                  scrollRef.current?.scrollTo({ y: 0, animated: true });
                }}
                onRejectLeave={row => setRejectingLeave(row)}
                onRetry={() => fetchLeaveData(false)}
                onSearchChange={text => {
                  setActiveFilters(prev => ({
                    ...prev,
                    search: text,
                    page: 1,
                  }));
                }}
                onStatusFilterChange={val => {
                  setMyFilters(prev => ({
                    ...prev,
                    statusFilter: val ?? '',
                    page: 1,
                  }));
                }}
                onTypeFilterChange={val => {
                  setActiveFilters(prev => ({
                    ...prev,
                    typeFilter: val ?? '',
                    page: 1,
                  }));
                }}
                onYearFilterChange={val => {
                  const next = val ?? '';
                  setActiveFilters(prev => ({
                    ...prev,
                    yearFilter: next,
                    monthFilter: next ? prev.monthFilter : '',
                    page: 1,
                  }));
                }}
                page={activeFilters.page}
                search={activeFilters.search}
                statusFilter={myFilters.statusFilter}
                totalPages={totalPages}
                typeFilter={activeFilters.typeFilter}
                yearFilter={activeFilters.yearFilter}
              />
            )}
          </>
        ) : (
          <AppErrorState
            icon={
              <AppIcon
                color={colors.textDisabled}
                icon={CalendarDays}
                size="xl"
              />
            }
            message="Your account does not have permissions assigned for leave management."
            testID="leave-no-access-state"
            title="No Leave Access"
          />
        )}
      </View>

      <ApplyLeaveModal
        onClose={() => setIsApplyModalOpen(false)}
        onSuccess={handleActionSuccess}
        visible={isApplyModalOpen}
      />

      {(() => {
        const detailsCaps = getLeaveActionCapabilities(detailsLeave, {
          currentUserId,
          currentEmployeeId,
          canApprove,
          canReject,
          canCancelOwn,
          canManage,
        });
        return (
          <LeaveDetailsModal
            canApprove={detailsCaps.canApproveRecord}
            canCancel={detailsCaps.canCancelRecord}
            canReject={detailsCaps.canRejectRecord}
            leave={detailsLeave}
            onApprove={row => setApprovingLeave(row)}
            onCancel={row => setCancellingLeave(row)}
            onClose={() => setDetailsLeave(null)}
            onReject={row => setRejectingLeave(row)}
            visible={Boolean(detailsLeave)}
          />
        );
      })()}

      <ApproveLeaveModal
        leave={approvingLeave}
        onClose={() => setApprovingLeave(null)}
        onSuccess={handleActionSuccess}
        visible={Boolean(approvingLeave)}
      />

      <RejectLeaveModal
        leave={rejectingLeave}
        onClose={() => setRejectingLeave(null)}
        onSuccess={handleActionSuccess}
        visible={Boolean(rejectingLeave)}
      />

      <CancelLeaveModal
        leave={cancellingLeave}
        onClose={() => setCancellingLeave(null)}
        onSuccess={handleActionSuccess}
        visible={Boolean(cancellingLeave)}
      />
    </AppContainer>
  );
}

export default LeaveScreen;
