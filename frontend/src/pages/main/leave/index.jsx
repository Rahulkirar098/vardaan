import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Stack } from '@mui/material';
import { AddRounded, RefreshRounded } from '@mui/icons-material';

import { leaveService, normalizeApiError } from '../../../services/api';
import { useSnackbar } from '../../../theme/useSnackbar';
import { useFocusRefetch } from '../../../utils';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import {
  LeaveCalendarTab,
  LeaveKpis,
  LeaveRequestsTab,
} from './components';
import {
  ApplyLeaveModal,
  ApproveLeaveDialog,
  CancelLeaveDialog,
  LeaveDetailsModal,
  RejectLeaveModal,
} from './modal';
import { leaveStyles as sx } from './styles';
import {
  AppButton,
  AppTab,
  AppTabs,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';

const DEFAULT_STATS = {
  pending: 0,
  approved: 0,
  rejected: 0,
  currentlyOnLeave: 0,
  total: 0,
};

const LeaveManagementPage = () => {
  const { showSnackbar: showSnack } = useSnackbar();
  const currentUserRole = localStorage.getItem('role') || 'employee';

  const currentUserId = useMemo(() => {
    const stored = localStorage.getItem('userId');
    if (stored) return stored;
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(base64));
        return payload.id || payload._id || payload.userId || '';
      } catch {
        return '';
      }
    }
    return '';
  }, []);

  const canApply =
    currentUserRole === 'employee' && hasPermission(PERMISSIONS.LEAVE_APPLY);
  const canViewOwn =
    currentUserRole === 'employee' && hasPermission(PERMISSIONS.LEAVE_VIEW_OWN);
  const canViewManagement =
    currentUserRole === 'admin' ||
    hasPermission(PERMISSIONS.LEAVE_VIEW_WORKFORCE) ||
    hasPermission(PERMISSIONS.LEAVE_VIEW) ||
    hasPermission(PERMISSIONS.LEAVE_MANAGE);
  const canApprove =
    currentUserRole === 'admin' ||
    hasPermission(PERMISSIONS.LEAVE_APPROVE) ||
    hasPermission(PERMISSIONS.LEAVE_MANAGE);
  const canReject =
    currentUserRole === 'admin' ||
    hasPermission(PERMISSIONS.LEAVE_APPROVE) ||
    hasPermission(PERMISSIONS.LEAVE_REJECT) ||
    hasPermission(PERMISSIONS.LEAVE_MANAGE);
  const canManage =
    currentUserRole === 'admin' || hasPermission(PERMISSIONS.LEAVE_MANAGE);

  const [sectionState, setActiveSection] = useState(() =>
    !canViewOwn && canViewManagement ? 'action' : 'overview',
  );
  const [overviewTabState, setOverviewTab] = useState(() =>
    canViewOwn ? 'my' : 'calendar',
  );
  const [actionTab, setActionTab] = useState('all');

  const activeSection =
    !canViewManagement && sectionState === 'action' ? 'overview' : sectionState;
  const overviewTab =
    !canViewOwn && overviewTabState === 'my' ? 'calendar' : overviewTabState;
  const activeTab =
    activeSection === 'action' && canViewManagement ? actionTab : overviewTab;

  const [leaves, setLeaves] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [initialLoading, setInitialLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const hasLoadedRef = useRef(false);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [myStatusFilter, setMyStatusFilter] = useState('');
  const [listMonth, setListMonth] = useState('');
  const [listYear, setListYear] = useState('');
  const [calendarPeriod, setCalendarPeriod] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalLeaves, setTotalLeaves] = useState(0);

  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [detailsLeave, setDetailsLeave] = useState(null);
  const [rejectingLeave, setRejectingLeave] = useState(null);
  const [approvingLeave, setApprovingLeave] = useState(null);
  const [cancellingLeave, setCancellingLeave] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      if (canViewManagement) {
        const res = await leaveService.getLeaveStats();
        setStats(res?.data?.stats || DEFAULT_STATS);
      }
    } catch {
      // non-blocking
    }
  }, [canViewManagement]);

  const didMountQueryRef = useRef(false);
  const latestQueryRef = useRef({
    page,
    limit,
    activeTab,
    typeFilter,
    myStatusFilter,
    listMonth,
    listYear,
    search,
    month: calendarPeriod.month,
    year: calendarPeriod.year,
  });

  useEffect(() => {
    latestQueryRef.current = {
      page,
      limit,
      activeTab,
      typeFilter,
      myStatusFilter,
      listMonth,
      listYear,
      search,
      month: calendarPeriod.month,
      year: calendarPeriod.year,
    };
  }, [
    page,
    limit,
    activeTab,
    typeFilter,
    myStatusFilter,
    listMonth,
    listYear,
    search,
    calendarPeriod.month,
    calendarPeriod.year,
  ]);

  const loadLeaves = useCallback(async (isRefresh = false, queryOverride) => {
    const q = queryOverride || latestQueryRef.current;
    if (!isRefresh && hasLoadedRef.current) {
      setTableLoading(true);
    }
    setError('');
    try {
      const isCalendarTab = q.activeTab === 'calendar';
      const isMyLeaveTab = q.activeTab === 'my';

      let statusParam;
      if (isMyLeaveTab) {
        statusParam = q.myStatusFilter || undefined;
      } else {
        if (q.activeTab === 'pending') statusParam = 'pending';
        if (q.activeTab === 'approved') statusParam = 'approved';
        if (q.activeTab === 'rejected') statusParam = 'rejected';
      }

      const params = isCalendarTab
        ? {
            page: 1,
            limit: 200,
            month: q.month,
            year: q.year,
          }
        : {
            page: q.page,
            limit: q.limit,
            status: statusParam,
            leaveType: q.typeFilter || undefined,
            month: q.listMonth || undefined,
            year: q.listYear || undefined,
            search: q.search ? q.search.trim() : undefined,
          };

      if (isCalendarTab) {
        const calRes = await leaveService.getLeaveCalendar(params);
        const calLeaves = calRes?.data?.leaves || calRes?.data?.data || [];
        setLeaves(calLeaves);
        setTotalLeaves(calLeaves.length);
        hasLoadedRef.current = true;
        return;
      }

      let res;
      if (isMyLeaveTab) {
        if (!canViewOwn) {
          setLeaves([]);
          setTotalLeaves(0);
          hasLoadedRef.current = true;
          return;
        }
        res = await leaveService.getMyLeaves(params);
      } else {
        if (!canViewManagement) {
          setLeaves([]);
          setTotalLeaves(0);
          hasLoadedRef.current = true;
          return;
        }
        res = await leaveService.getHospitalLeaves(params);
      }

      const fetchedLeaves = res?.data?.leaves || res?.data?.data || [];
      const total =
        res?.data?.pagination?.total ?? res?.data?.total ?? fetchedLeaves.length;
      const totalPages =
        res?.data?.pagination?.totalPages ?? Math.ceil(total / q.limit) ?? 1;

      if (!isCalendarTab && q.page > totalPages && totalPages > 0) {
        setPage(totalPages);
        return;
      }

      setLeaves(fetchedLeaves);
      setTotalLeaves(total);
      hasLoadedRef.current = true;
    } catch (err) {
      setError(
        normalizeApiError(err).message || 'Failed to load leave requests.',
      );
    } finally {
      setTableLoading(false);
      setInitialLoading(false);
    }
  }, [canViewManagement, canViewOwn]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([loadStats(), loadLeaves(true)]);
    } finally {
      setRefreshing(false);
    }
  }, [loadLeaves, loadStats]);

  const refetchLeaveData = useCallback(() => {
    loadStats();
    loadLeaves(true);
  }, [loadLeaves, loadStats]);

  useFocusRefetch(refetchLeaveData);

  useEffect(() => {
    if (!didMountQueryRef.current) {
      didMountQueryRef.current = true;
      return undefined;
    }
    const q = {
      page,
      limit,
      activeTab,
      typeFilter,
      myStatusFilter,
      listMonth,
      listYear,
      search,
      month: calendarPeriod.month,
      year: calendarPeriod.year,
    };
    const timer = setTimeout(() => {
      loadLeaves(false, q);
    }, search && activeTab !== 'calendar' ? 300 : 0);
    return () => clearTimeout(timer);
  }, [
    loadLeaves,
    page,
    limit,
    activeTab,
    typeFilter,
    myStatusFilter,
    listMonth,
    listYear,
    search,
    calendarPeriod.month,
    calendarPeriod.year,
  ]);

  const handleApproveConfirm = async () => {
    if (!approvingLeave) return;
    setActionLoading(true);
    try {
      const res = await leaveService.approveLeave(approvingLeave._id);
      if (res?.message) {
        showSnack(res.message);
      }
      setApprovingLeave(null);
      loadLeaves();
      loadStats();
    } catch (err) {
      showSnack(
        normalizeApiError(err).message || 'Failed to approve leave request.',
        'error',
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancellingLeave) return;
    setActionLoading(true);
    try {
      const res = await leaveService.cancelLeave(cancellingLeave._id);
      if (res?.message) {
        showSnack(res.message);
      }
      setCancellingLeave(null);
      loadLeaves();
      loadStats();
    } catch (err) {
      showSnack(
        normalizeApiError(err).message || 'Failed to cancel leave request.',
        'error',
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (initialLoading) {
    return <MainContentLoader />;
  }

  return (
    <>
      <PageHeader
        title="Leave Management"
        description="Review employee leave applications, authorize workforce requests, and manage personal leave history."
        actions={
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <AppButton
              variant="outlined"
              size="small"
              startIcon={<RefreshRounded />}
              onClick={handleRefresh}
              loading={refreshing}
            >
              Refresh
            </AppButton>
            {canApply && (
              <AppButton
                variant="primary"
                startIcon={<AddRounded />}
                onClick={() => setIsApplyOpen(true)}
              >
                Apply Leave
              </AppButton>
            )}
          </Stack>
        }
      />

      {canViewManagement && <LeaveKpis stats={stats} />}

      <Box>
        <Box sx={sx.tabsWrap}>
          <AppTabs
            value={activeSection}
            onChange={(_, val) => {
              setActiveSection(val);
              setPage(1);
            }}
            variant="scrollable"
            scrollButtons="auto"
            sx={sx.tabsSx}
          >
            <AppTab value="overview" label="Leave Overview" />
            {canViewManagement && <AppTab value="action" label="Action" />}
          </AppTabs>
        </Box>

        <Box sx={sx.subTabsWrap}>
          {activeSection === 'overview' ? (
            <>
              {canViewOwn && (
                <AppButton
                  variant={overviewTab === 'my' ? 'primary' : 'text'}
                  size="small"
                  sx={sx.subTabBtn(overviewTab === 'my')}
                  onClick={() => {
                    setOverviewTab('my');
                    setPage(1);
                  }}
                >
                  My Leave
                </AppButton>
              )}
              <AppButton
                variant={overviewTab === 'calendar' ? 'primary' : 'text'}
                size="small"
                sx={sx.subTabBtn(overviewTab === 'calendar')}
                onClick={() => {
                  setOverviewTab('calendar');
                  setPage(1);
                }}
              >
                Who&apos;s On Leave
              </AppButton>
            </>
          ) : (
            <>
              {[
                { value: 'all', label: 'All' },
                { value: 'pending', label: `Pending (${stats.pending})` },
                { value: 'approved', label: 'Approved' },
                { value: 'rejected', label: 'Rejected' },
              ].map((item) => (
                <AppButton
                  key={item.value}
                  variant={actionTab === item.value ? 'primary' : 'text'}
                  size="small"
                  sx={sx.subTabBtn(actionTab === item.value)}
                  onClick={() => {
                    setActionTab(item.value);
                    setPage(1);
                  }}
                >
                  {item.label}
                </AppButton>
              ))}
            </>
          )}
        </Box>
      </Box>

      {activeTab === 'calendar' ? (
        <Box>
          <LeaveCalendarTab
            canViewPending={canViewManagement}
            leaves={leaves}
            onMonthChange={(nextYear, nextMonth) =>
              setCalendarPeriod({ year: nextYear, month: nextMonth })
            }
          />
        </Box>
      ) : (
        <LeaveRequestsTab
            activeTab={activeTab}
            leaves={leaves}
            totalLeaves={totalLeaves}
            page={page}
            limit={limit}
            search={search}
            typeFilter={typeFilter}
            statusFilter={myStatusFilter}
            monthFilter={listMonth}
            yearFilter={listYear}
            tableLoading={tableLoading}
            error={error}
            currentUserId={currentUserId}
            canApply={canApply}
            canApprove={canApprove}
            canReject={canReject}
            canManage={canManage}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            onTypeFilterChange={(val) => {
              setTypeFilter(val);
              setPage(1);
            }}
            onStatusFilterChange={(val) => {
              setMyStatusFilter(val);
              setPage(1);
            }}
            onMonthFilterChange={(val) => {
              setListMonth(val);
              if (val !== '' && listYear === '') {
                setListYear(new Date().getFullYear());
              }
              setPage(1);
            }}
            onYearFilterChange={(val) => {
              setListYear(val);
              if (val === '') {
                setListMonth('');
              }
              setPage(1);
            }}
            onClearFilters={() => {
              setSearch('');
              setTypeFilter('');
              setMyStatusFilter('');
              setListMonth('');
              setListYear('');
              setPage(1);
            }}
            onPageChange={(newPage) => setPage(newPage)}
            onLimitChange={(newLimit) => {
              setLimit(newLimit);
              setPage(1);
            }}
            onRetry={loadLeaves}
            onOpenApply={() => setIsApplyOpen(true)}
            onInspectLeave={(row) => setDetailsLeave(row)}
            onApproveLeave={(row) => setApprovingLeave(row)}
            onRejectLeave={(row) => setRejectingLeave(row)}
            onCancelLeave={(row) => setCancellingLeave(row)}
        />
      )}

      <ApplyLeaveModal
        open={isApplyOpen}
        onClose={() => setIsApplyOpen(false)}
        onSuccess={(msg) => {
          if (msg) showSnack(msg);
          loadLeaves();
          loadStats();
        }}
      />

      <LeaveDetailsModal
        open={!!detailsLeave}
        leave={detailsLeave}
        onClose={() => setDetailsLeave(null)}
      />

      <RejectLeaveModal
        open={!!rejectingLeave}
        leave={rejectingLeave}
        onClose={() => setRejectingLeave(null)}
        onSuccess={(msg) => {
          if (msg) showSnack(msg);
          loadLeaves();
          loadStats();
        }}
      />

      <ApproveLeaveDialog
        leave={approvingLeave}
        loading={actionLoading}
        onCancel={() => setApprovingLeave(null)}
        onConfirm={handleApproveConfirm}
      />

      <CancelLeaveDialog
        leave={cancellingLeave}
        loading={actionLoading}
        onCancel={() => setCancellingLeave(null)}
        onConfirm={handleCancelConfirm}
      />
    </>
  );
};

export default LeaveManagementPage;
