import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Stack } from '@mui/material';
import { AddRounded, RefreshRounded } from '@mui/icons-material';

import { useAppSelector } from '../../../redux';
import { leaveService, normalizeApiError } from '../../../services/api';
import { useSnackbar } from '../../../theme/useSnackbar';
import { useFocusRefetch } from '../../../utils';
import { getCalendarDateKey, getTodayDateStr, pad2 } from '../../../utils/date';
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
  cancelled: 0,
  currentlyOnLeave: 0,
  total: 0,
};

const createInitialFilterState = () => ({
  search: '',
  typeFilter: '',
  statusFilter: '',
  month: '',
  year: '',
  page: 1,
  limit: 100,
});

const LeaveManagementPage = () => {
  const { showSnackbar: showSnack } = useSnackbar();
  const reduxUser = useAppSelector((state) => state.auth.user);
  const currentUserRole = reduxUser?.role || localStorage.getItem('role') || 'employee';

  const currentUserId = useMemo(() => {
    const reduxId = reduxUser?.id || reduxUser?._id;
    if (reduxId) return String(reduxId);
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
  }, [reduxUser?.id, reduxUser?._id]);

  const currentEmployeeId = String(reduxUser?.employeeId || '');

  const canApply =
    currentUserRole === 'employee' && hasPermission(PERMISSIONS.LEAVE_APPLY);
  const canViewOwn =
    currentUserRole === 'employee' && hasPermission(PERMISSIONS.LEAVE_VIEW_OWN);
  const canCancelOwn =
    currentUserRole === 'employee' && hasPermission(PERMISSIONS.LEAVE_CANCEL_OWN);
  const canViewManagement =
    currentUserRole === 'admin' ||
    hasPermission(PERMISSIONS.LEAVE_VIEW_WORKFORCE) ||
    hasPermission(PERMISSIONS.LEAVE_VIEW) ||
    hasPermission(PERMISSIONS.LEAVE_APPROVE) ||
    hasPermission(PERMISSIONS.LEAVE_REJECT) ||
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
  const [calendarTruncated, setCalendarTruncated] = useState(false);
  const hasLoadedRef = useRef(false);

  const [myFilters, setMyFilters] = useState(createInitialFilterState);
  const [workforceFilters, setWorkforceFilters] = useState(createInitialFilterState);
  const activeFilters = activeTab === 'my' ? myFilters : workforceFilters;
  const setActiveFilters = activeTab === 'my' ? setMyFilters : setWorkforceFilters;

  const [calendarPeriod, setCalendarPeriod] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  });
  const [calendarSelectedDateStr, setCalendarSelectedDateStr] = useState(() =>
    getTodayDateStr(),
  );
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
    } catch (err) {
      showSnack(
        normalizeApiError(err).message || 'Failed to load leave statistics.',
        'error',
      );
    }
  }, [canViewManagement, showSnack]);

  const didMountQueryRef = useRef(false);
  const latestQueryRef = useRef({
    page: activeFilters.page,
    limit: activeFilters.limit,
    activeTab,
    typeFilter: activeFilters.typeFilter,
    myStatusFilter: myFilters.statusFilter,
    listMonth: activeFilters.month,
    listYear: activeFilters.year,
    search: activeFilters.search,
    month: calendarPeriod.month,
    year: calendarPeriod.year,
  });

  useEffect(() => {
    latestQueryRef.current = {
      page: activeFilters.page,
      limit: activeFilters.limit,
      activeTab,
      typeFilter: activeFilters.typeFilter,
      myStatusFilter: myFilters.statusFilter,
      listMonth: activeFilters.month,
      listYear: activeFilters.year,
      search: activeFilters.search,
      month: calendarPeriod.month,
      year: calendarPeriod.year,
    };
  }, [
    activeFilters.page,
    activeFilters.limit,
    activeFilters.typeFilter,
    activeFilters.month,
    activeFilters.year,
    activeFilters.search,
    activeTab,
    myFilters.statusFilter,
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
        if (q.activeTab === 'cancelled') statusParam = 'cancelled';
      }

      const params = isCalendarTab
        ? {
            page: 1,
            limit: 500,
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
        const calTotal = calRes?.data?.pagination?.total ?? calLeaves.length;
        setLeaves(calLeaves);
        setTotalLeaves(calTotal);
        setCalendarTruncated(calTotal > calLeaves.length);
        hasLoadedRef.current = true;
        return;
      }

      setCalendarTruncated(false);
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
        setActiveFilters((prev) => ({ ...prev, page: totalPages }));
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
  }, [canViewManagement, canViewOwn, setActiveFilters]);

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
      page: activeFilters.page,
      limit: activeFilters.limit,
      activeTab,
      typeFilter: activeFilters.typeFilter,
      myStatusFilter: myFilters.statusFilter,
      listMonth: activeFilters.month,
      listYear: activeFilters.year,
      search: activeFilters.search,
      month: calendarPeriod.month,
      year: calendarPeriod.year,
    };
    const timer = setTimeout(() => {
      loadLeaves(false, q);
    }, activeFilters.search && activeTab !== 'calendar' ? 300 : 0);
    return () => clearTimeout(timer);
  }, [
    loadLeaves,
    activeFilters.page,
    activeFilters.limit,
    activeFilters.typeFilter,
    activeFilters.month,
    activeFilters.year,
    activeFilters.search,
    activeTab,
    myFilters.statusFilter,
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

  const detailsIsOwn = useMemo(() => {
    if (!detailsLeave) return false;
    const empId = String(detailsLeave.employeeId?._id || detailsLeave.employeeId || '');
    const empUserId = String(detailsLeave.employeeId?.userId || '');
    const appliedById = String(detailsLeave.appliedBy?._id || detailsLeave.appliedBy || '');
    return Boolean(
      (currentEmployeeId && empId && empId === currentEmployeeId) ||
        (currentUserId && empUserId && empUserId === String(currentUserId)) ||
        (currentUserId && appliedById && appliedById === String(currentUserId)),
    );
  }, [detailsLeave, currentEmployeeId, currentUserId]);

  const detailsStatusLower = String(detailsLeave?.status || '').toLowerCase();
  const detailsCanApprove =
    Boolean(detailsLeave) &&
    detailsStatusLower === 'pending' &&
    !detailsIsOwn &&
    activeTab !== 'my' &&
    canApprove;
  const detailsCanReject =
    Boolean(detailsLeave) &&
    detailsStatusLower === 'pending' &&
    !detailsIsOwn &&
    activeTab !== 'my' &&
    canReject;
  const detailsCanCancel =
    Boolean(detailsLeave) &&
    (detailsStatusLower === 'pending' ||
      (detailsStatusLower === 'approved' &&
        getCalendarDateKey(detailsLeave.startDate) >= getTodayDateStr())) &&
    ((detailsIsOwn && canCancelOwn) || canManage);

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
                { value: 'cancelled', label: 'Cancelled' },
              ].map((item) => (
                <AppButton
                  key={item.value}
                  variant={actionTab === item.value ? 'primary' : 'text'}
                  size="small"
                  sx={sx.subTabBtn(actionTab === item.value)}
                  onClick={() => {
                    setActionTab(item.value);
                    setWorkforceFilters((prev) => ({ ...prev, page: 1 }));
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
            initialDate={`${calendarPeriod.year}-${pad2(calendarPeriod.month)}-01`}
            selectedDateStr={calendarSelectedDateStr}
            onSelectDate={setCalendarSelectedDateStr}
            loading={tableLoading}
            error={error}
            onRetry={() => loadLeaves(false)}
            onInspectLeave={(leave) => setDetailsLeave(leave)}
            truncationWarning={calendarTruncated}
            onMonthChange={(nextYear, nextMonth) => {
              setCalendarPeriod({ year: nextYear, month: nextMonth });
              setCalendarSelectedDateStr((prev) => {
                const targetPrefix = `${nextYear}-${pad2(nextMonth)}-`;
                return prev && prev.startsWith(targetPrefix)
                  ? prev
                  : `${targetPrefix}01`;
              });
            }}
          />
        </Box>
      ) : (
        <LeaveRequestsTab
            activeTab={activeTab}
            leaves={leaves}
            totalLeaves={totalLeaves}
            page={activeFilters.page}
            limit={activeFilters.limit}
            search={activeFilters.search}
            typeFilter={activeFilters.typeFilter}
            statusFilter={myFilters.statusFilter}
            monthFilter={activeFilters.month}
            yearFilter={activeFilters.year}
            tableLoading={tableLoading}
            error={error}
            currentUserId={currentUserId}
            currentEmployeeId={currentEmployeeId}
            canApply={canApply}
            canCancelOwn={canCancelOwn}
            canApprove={canApprove}
            canReject={canReject}
            canManage={canManage}
            onSearchChange={(val) =>
              setActiveFilters((prev) => ({ ...prev, search: val, page: 1 }))
            }
            onTypeFilterChange={(val) =>
              setActiveFilters((prev) => ({ ...prev, typeFilter: val, page: 1 }))
            }
            onStatusFilterChange={(val) =>
              setMyFilters((prev) => ({ ...prev, statusFilter: val, page: 1 }))
            }
            onMonthFilterChange={(val) =>
              setActiveFilters((prev) => ({
                ...prev,
                month: val,
                year:
                  val !== '' && prev.year === ''
                    ? new Date().getFullYear()
                    : prev.year,
                page: 1,
              }))
            }
            onYearFilterChange={(val) =>
              setActiveFilters((prev) => ({
                ...prev,
                year: val,
                month: val === '' ? '' : prev.month,
                page: 1,
              }))
            }
            onClearFilters={() => {
              setActiveFilters((prev) => ({
                ...prev,
                search: '',
                typeFilter: '',
                statusFilter: '',
                month: '',
                year: '',
                page: 1,
              }));
            }}
            onPageChange={(newPage) =>
              setActiveFilters((prev) => ({ ...prev, page: newPage }))
            }
            onLimitChange={(newLimit) =>
              setActiveFilters((prev) => ({ ...prev, limit: newLimit, page: 1 }))
            }
            onRetry={() => loadLeaves(false)}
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
        canApprove={detailsCanApprove}
        canReject={detailsCanReject}
        canCancel={detailsCanCancel}
        onApprove={(row) => setApprovingLeave(row)}
        onReject={(row) => setRejectingLeave(row)}
        onCancel={(row) => setCancellingLeave(row)}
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
