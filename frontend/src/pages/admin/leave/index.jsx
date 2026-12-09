import { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Tab, Tabs } from '@mui/material';
import { AddRounded } from '@mui/icons-material';
import {
  AppButton,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';
import GlassCard from '../../../components/GlassCard';
import { leaveService } from '../../../services/leave.service';
import { useSnackbar } from '../../../theme/SnackbarProvider';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import AppLayout from '../../../wrapper/AppLayout';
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
import { leaveStyles as sx } from './style';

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

  const [activeSection, setActiveSection] = useState(() =>
    !canViewOwn && canViewManagement ? 'action' : 'overview',
  );
  const [overviewTab, setOverviewTab] = useState(() =>
    canViewOwn ? 'my' : 'calendar',
  );
  const [actionTab, setActionTab] = useState('all');

  const activeTab =
    activeSection === 'action' && canViewManagement ? actionTab : overviewTab;

  const [leaves, setLeaves] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [initialLoading, setInitialLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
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

  useEffect(() => {
    if (!canViewManagement && activeSection === 'action') {
      setActiveSection('overview');
    }
    if (!canViewOwn && overviewTab === 'my') {
      setOverviewTab('calendar');
    }
  }, [canViewManagement, canViewOwn, activeSection, overviewTab]);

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

  const loadLeaves = useCallback(async () => {
    setTableLoading(true);
    setError('');
    try {
      const isCalendarTab = activeTab === 'calendar';
      const isMyLeaveTab = activeTab === 'my';

      let statusParam;
      if (activeTab === 'pending') statusParam = 'pending';
      if (activeTab === 'approved') statusParam = 'approved';
      if (activeTab === 'rejected') statusParam = 'rejected';

      const params = isCalendarTab
        ? {
            page: 1,
            limit: 200,
            month: calendarPeriod.month,
            year: calendarPeriod.year,
          }
        : {
            page,
            limit,
            status: statusParam,
            leaveType: typeFilter || undefined,
            search: search ? search.trim() : undefined,
          };

      if (isCalendarTab) {
        const calRes = await leaveService.getLeaveCalendar(params);
        const calLeaves = calRes?.data?.leaves || calRes?.data?.data || [];
        setLeaves(calLeaves);
        setTotalLeaves(calLeaves.length);
        return;
      }

      let res;
      if (isMyLeaveTab) {
        if (!canViewOwn) {
          setLeaves([]);
          setTotalLeaves(0);
          return;
        }
        res = await leaveService.getMyLeaves(params);
      } else {
        if (!canViewManagement) {
          setLeaves([]);
          setTotalLeaves(0);
          return;
        }
        res = await leaveService.getHospitalLeaves(params);
      }

      const fetchedLeaves = res?.data?.leaves || res?.data?.data || [];
      const total =
        res?.data?.pagination?.total ?? res?.data?.total ?? fetchedLeaves.length;
      const totalPages =
        res?.data?.pagination?.totalPages ?? Math.ceil(total / limit) ?? 1;

      if (!isCalendarTab && page > totalPages && totalPages > 0) {
        setPage(totalPages);
        return;
      }

      setLeaves(fetchedLeaves);
      setTotalLeaves(total);
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Failed to load leave requests.',
      );
    } finally {
      setTableLoading(false);
      setInitialLoading(false);
    }
  }, [
    page,
    limit,
    activeTab,
    typeFilter,
    search,
    calendarPeriod.month,
    calendarPeriod.year,
    canViewManagement,
    canViewOwn,
  ]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    const timer = setTimeout(loadLeaves, search && activeTab !== 'calendar' ? 300 : 0);
    return () => clearTimeout(timer);
  }, [loadLeaves, search, activeTab]);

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
        err?.response?.data?.message || 'Failed to approve leave request.',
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
        err?.response?.data?.message || 'Failed to cancel leave request.',
        'error',
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <AppLayout>
        <MainContentLoader />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        title="Leave Management"
        description="Review employee leave applications, authorize workforce requests, and manage personal leave history."
        actions={
          canApply && (
            <AppButton
              variant="primary"
              startIcon={<AddRounded />}
              onClick={() => setIsApplyOpen(true)}
            >
              Apply Leave
            </AppButton>
          )
        }
      />

      {canViewManagement && <LeaveKpis stats={stats} />}

      <GlassCard sx={sx.mainCard}>
        <Box sx={sx.tabsWrap}>
          <Tabs
            value={activeSection}
            onChange={(_, val) => {
              setActiveSection(val);
              setPage(1);
            }}
            variant="scrollable"
            scrollButtons="auto"
            sx={sx.tabsSx}
          >
            <Tab value="overview" label="Leave Overview" />
            {canViewManagement && <Tab value="action" label="Action" />}
          </Tabs>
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

        {activeTab === 'calendar' ? (
          <Box sx={{ p: 3 }}>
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
      </GlassCard>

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
    </AppLayout>
  );
};

export default LeaveManagementPage;
