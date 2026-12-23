import { useCallback, useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { RefreshRounded } from '@mui/icons-material';

import { TodayAttendanceCard } from '../../../components/features';
import { attendanceService, normalizeApiError } from '../../../services/api';
import { useSnackbar } from '../../../theme/useSnackbar';
import { useFocusRefetch } from '../../../utils';
import { getTodayDateStr, MONTHS_LONG } from '../../../utils/date';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import {
  MonthlyAttendanceKpis,
  MyAttendanceTab,
  MyRegularizationTab,
  RegularizationRequestsTab,
  WorkforceAttendanceTab,
} from './components';
import {
  CancelRegularizationModal,
  RegularizationDetailsModal,
  RejectRegularizationModal,
  RequestRegularizationModal,
} from './modal';
import { attendanceStyles as sx } from './styles';
import {
  AppButton,
  AppTab,
  AppTabs,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';

const AttendancePage = () => {
  const currentRole = localStorage.getItem('role') || 'employee';
  const canUseSelfAttendance =
    currentRole === 'employee' && hasPermission(PERMISSIONS.ATTENDANCE_VIEW_OWN);

  const canViewWorkforce =
    currentRole === 'admin' ||
    hasPermission(PERMISSIONS.ATTENDANCE_VIEW) ||
    hasPermission(PERMISSIONS.ATTENDANCE_MANAGE);

  const canManageRegularization =
    currentRole === 'admin' ||
    hasPermission(PERMISSIONS.REGULARIZATION_VIEW) ||
    hasPermission(PERMISSIONS.REGULARIZATION_APPROVE) ||
    hasPermission(PERMISSIONS.REGULARIZATION_REJECT) ||
    hasPermission(PERMISSIONS.REGULARIZATION_MANAGE) ||
    hasPermission(PERMISSIONS.ATTENDANCE_MANAGE);

  const canApproveRegularization =
    currentRole === 'admin' ||
    hasPermission(PERMISSIONS.REGULARIZATION_APPROVE) ||
    hasPermission(PERMISSIONS.REGULARIZATION_MANAGE) ||
    hasPermission(PERMISSIONS.ATTENDANCE_MANAGE);

  const canRejectRegularization =
    currentRole === 'admin' ||
    hasPermission(PERMISSIONS.REGULARIZATION_REJECT) ||
    hasPermission(PERMISSIONS.REGULARIZATION_MANAGE) ||
    hasPermission(PERMISSIONS.ATTENDANCE_MANAGE);

  const [activeSection, setActiveSection] = useState(() =>
    !canUseSelfAttendance && canManageRegularization ? 'action' : 'overview',
  );
  const [overviewTab, setOverviewTab] = useState(() =>
    canUseSelfAttendance ? 'my' : 'workforce',
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [myLoading, setMyLoading] = useState(false);
  const [workforceLoading, setWorkforceLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const hasLoadedRef = useRef(false);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [myHistory, setMyHistory] = useState([]);
  const [workforceHistory, setWorkforceHistory] = useState([]);
  const [workforceSearch, setWorkforceSearch] = useState('');
  const [debouncedWorkforceSearch, setDebouncedWorkforceSearch] = useState('');
  const [workforceMonth, setWorkforceMonth] = useState('');
  const [workforceYear, setWorkforceYear] = useState(() =>
    new Date().getFullYear(),
  );
  const [workforceDateFilter, setWorkforceDateFilter] = useState('');
  const [workforceStatus, setWorkforceStatus] = useState('');
  const [regSearch, setRegSearch] = useState('');
  const [debouncedRegSearch, setDebouncedRegSearch] = useState('');
  const [regMonth, setRegMonth] = useState('');
  const [regYear, setRegYear] = useState(() => new Date().getFullYear());
  const [regLoading, setRegLoading] = useState(false);
  const [myMonth, setMyMonth] = useState(() => new Date().getMonth() + 1);
  const [myYear, setMyYear] = useState(() => new Date().getFullYear());
  const [myRegularizations, setMyRegularizations] = useState([]);
  const [workforceRegularizations, setWorkforceRegularizations] = useState([]);
  const [stats, setStats] = useState({
    present: 0,
    halfDay: 0,
    absent: 0,
    workingDays: 0,
  });
  const [selectedDateStr, setSelectedDateStr] = useState(() =>
    getTodayDateStr(),
  );

  const { showSnackbar } = useSnackbar();
  const setToast = useCallback(
    (arg) => {
      if (typeof arg === 'function') return;
      if (arg && arg.open && arg.message) {
        showSnackbar(arg.message, arg.severity || 'info');
      }
    },
    [showSnackbar],
  );

  // Regularization modal & cancel state
  const [isRegularizationModalOpen, setIsRegularizationModalOpen] =
    useState(false);
  const [cancellingRequest, setCancellingRequest] = useState(null);
  const [cancellingLoading, setCancellingLoading] = useState(false);

  // Management Regularization review / details state
  const [viewingRequest, setViewingRequest] = useState(null);
  const [rejectingRequest, setRejectingRequest] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedWorkforceSearch(workforceSearch.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [workforceSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedRegSearch(regSearch.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [regSearch]);

  const buildWorkforceQueryParams = useCallback(
    () => ({
      limit: 200,
      ...(workforceDateFilter ? { dateStr: workforceDateFilter } : {}),
      ...(!workforceDateFilter && workforceMonth
        ? { month: workforceMonth, year: workforceYear }
        : {}),
      ...(workforceStatus ? { status: workforceStatus } : {}),
      ...(debouncedWorkforceSearch ? { search: debouncedWorkforceSearch } : {}),
    }),
    [
      workforceDateFilter,
      workforceMonth,
      workforceYear,
      workforceStatus,
      debouncedWorkforceSearch,
    ],
  );

  const buildRegQueryParams = useCallback(
    () => ({
      limit: 200,
      ...(regMonth ? { month: regMonth, year: regYear } : {}),
      ...(debouncedRegSearch ? { search: debouncedRegSearch } : {}),
    }),
    [regMonth, regYear, debouncedRegSearch],
  );

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setLoading(true);
      }
      try {
        const todayDateKey = getTodayDateStr(new Date());

        if (canUseSelfAttendance) {
          const [todayRes, myRes, statsRes, regRes] = await Promise.all([
            attendanceService
              .getTodayAttendance(todayDateKey)
              .catch(() => ({ data: null })),
            attendanceService
              .getMyAttendance({ month: myMonth, year: myYear })
              .catch(() => ({ data: [] })),
            attendanceService
              .getAttendanceStats({ month: myMonth, year: myYear })
              .catch(() => ({
                data: { present: 0, halfDay: 0, absent: 0, workingDays: 0 },
              })),
            attendanceService.getMyRegularizations().catch(() => ({ data: [] })),
          ]);

          setTodayAttendance(todayRes?.data || null);
          setMyHistory(Array.isArray(myRes?.data) ? myRes.data : []);
          setStats(
            statsRes?.data || {
              present: 0,
              halfDay: 0,
              absent: 0,
              workingDays: 0,
            },
          );
          setMyRegularizations(Array.isArray(regRes?.data) ? regRes.data : []);
        }

        if (canViewWorkforce) {
          const wfRes = await attendanceService
            .getHospitalAttendance(buildWorkforceQueryParams())
            .catch(() => ({ data: [] }));
          setWorkforceHistory(Array.isArray(wfRes?.data) ? wfRes.data : []);
        }

        if (canManageRegularization) {
          const wfRegRes = await attendanceService
            .getHospitalRegularizations(buildRegQueryParams())
            .catch(() => ({ data: [] }));
          setWorkforceRegularizations(
            Array.isArray(wfRegRes?.data) ? wfRegRes.data : [],
          );
        }
        hasLoadedRef.current = true;
      } catch {
        setToast({
          open: true,
          message: 'Failed to load attendance data.',
          severity: 'error',
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      canUseSelfAttendance,
      canViewWorkforce,
      canManageRegularization,
      myMonth,
      myYear,
      buildWorkforceQueryParams,
      buildRegQueryParams,
      setToast,
    ],
  );

  const handleChangeMyMonthYear = useCallback(
    async (nextMonth, nextYear) => {
      setMyMonth(nextMonth);
      setMyYear(nextYear);
      const mm = String(nextMonth).padStart(2, '0');
      const now = new Date();
      const day =
        now.getMonth() + 1 === nextMonth && now.getFullYear() === nextYear
          ? String(now.getDate()).padStart(2, '0')
          : '01';
      setSelectedDateStr(`${nextYear}-${mm}-${day}`);
      if (!canUseSelfAttendance) return;
      setMyLoading(true);
      try {
        const [myRes, statsRes] = await Promise.all([
          attendanceService
            .getMyAttendance({ month: nextMonth, year: nextYear })
            .catch(() => ({ data: [] })),
          attendanceService
            .getAttendanceStats({ month: nextMonth, year: nextYear })
            .catch(() => ({
              data: { present: 0, halfDay: 0, absent: 0, workingDays: 0 },
            })),
        ]);
        setMyHistory(Array.isArray(myRes?.data) ? myRes.data : []);
        setStats(
          statsRes?.data || {
            present: 0,
            halfDay: 0,
            absent: 0,
            workingDays: 0,
          },
        );
      } finally {
        setMyLoading(false);
      }
    },
    [canUseSelfAttendance],
  );

  useEffect(() => {
    if (!hasLoadedRef.current || !canViewWorkforce) return undefined;
    let active = true;
    setWorkforceLoading(true);
    attendanceService
      .getHospitalAttendance(buildWorkforceQueryParams())
      .then((wfRes) => {
        if (active) {
          setWorkforceHistory(Array.isArray(wfRes?.data) ? wfRes.data : []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setWorkforceLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canViewWorkforce, buildWorkforceQueryParams]);

  useEffect(() => {
    if (!hasLoadedRef.current || !canManageRegularization) return undefined;
    let active = true;
    setRegLoading(true);
    attendanceService
      .getHospitalRegularizations(buildRegQueryParams())
      .then((wfRegRes) => {
        if (active) {
          setWorkforceRegularizations(
            Array.isArray(wfRegRes?.data) ? wfRegRes.data : [],
          );
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setRegLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canManageRegularization, buildRegQueryParams]);

  const refetchData = useCallback(() => {
    loadData(false);
  }, [loadData]);

  useFocusRefetch(refetchData);

  const handleCheckIn = async () => {
    setSubmitting(true);
    try {
      const res = await attendanceService.checkIn({ dateStr: getTodayDateStr() });
      if (res?.message) {
        setToast({ open: true, message: res.message, severity: 'success' });
      }
      await loadData();
    } catch (err) {
      setToast({
        open: true,
        message:
          normalizeApiError(err).message ||
          'Check-in failed. Please try again.',
        severity: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    setSubmitting(true);
    try {
      const res = await attendanceService.checkOut({ dateStr: getTodayDateStr() });
      if (res?.message) {
        setToast({ open: true, message: res.message, severity: 'success' });
      }
      await loadData();
    } catch (err) {
      setToast({
        open: true,
        message:
          normalizeApiError(err).message ||
          'Check-out failed. Please try again.',
        severity: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancellingRequest) return;
    setCancellingLoading(true);
    try {
      const res = await attendanceService.cancelRegularization(
        cancellingRequest._id,
      );
      if (res?.message) {
        setToast({ open: true, message: res.message, severity: 'success' });
      }
      setCancellingRequest(null);
      await loadData();
    } catch (err) {
      setToast({
        open: true,
        message:
          normalizeApiError(err).message ||
          'Failed to cancel regularization request.',
        severity: 'error',
      });
    } finally {
      setCancellingLoading(false);
    }
  };

  const handleApproveRequest = async (id) => {
    setActionLoading(true);
    try {
      const res = await attendanceService.approveRegularization(id);
      if (res?.message) {
        setToast({ open: true, message: res.message, severity: 'success' });
      }
      await loadData();
    } catch (err) {
      setToast({
        open: true,
        message:
          normalizeApiError(err).message ||
          'Failed to approve regularization request.',
        severity: 'error',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectingRequest) return;
    setActionLoading(true);
    try {
      const res = await attendanceService.rejectRegularization(
        rejectingRequest._id,
        { reviewReason: rejectReason },
      );
      if (res?.message) {
        setToast({ open: true, message: res.message, severity: 'success' });
      }
      setRejectingRequest(null);
      setRejectReason('');
      await loadData();
    } catch (err) {
      setToast({
        open: true,
        message:
          normalizeApiError(err).message ||
          'Failed to reject regularization request.',
        severity: 'error',
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <MainContentLoader />;
  }

  return (
    <>
      <PageHeader
        title="Attendance"
        description={
          canUseSelfAttendance
            ? 'Track your daily attendance and working history.'
            : 'Review hospital workforce attendance logs and regularization requests.'
        }
        actions={
          <AppButton
            variant="outlined"
            size="small"
            startIcon={<RefreshRounded />}
            onClick={() => loadData(true)}
            loading={refreshing}
          >
            Refresh
          </AppButton>
        }
      />

      {canUseSelfAttendance && (
        <>
          <TodayAttendanceCard
            attendance={todayAttendance}
            loading={loading}
            submitting={submitting}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
          />
          <MonthlyAttendanceKpis
            stats={stats}
            monthLabel={`${MONTHS_LONG[myMonth - 1]} ${myYear}`}
          />
        </>
      )}

      <Box>
        <Box sx={sx.tabsBarWrap}>
          <AppTabs
            value={activeSection}
            onChange={(_e, val) => setActiveSection(val)}
            sx={sx.tabsSx}
          >
            {(canUseSelfAttendance || canViewWorkforce) && (
              <AppTab value="overview" label="Attendance" />
            )}
            {canManageRegularization && <AppTab value="action" label="Action" />}
          </AppTabs>
        </Box>

        {activeSection === 'overview' &&
          (canUseSelfAttendance || canViewWorkforce) && (
            <Box sx={sx.subTabsWrap}>
              {canUseSelfAttendance && (
                <AppButton
                  variant={overviewTab === 'my' ? 'primary' : 'text'}
                  size="small"
                  sx={sx.subTabBtn(overviewTab === 'my')}
                  onClick={() => setOverviewTab('my')}
                >
                  My Attendance
                </AppButton>
              )}
              {canUseSelfAttendance && (
                <AppButton
                  variant={overviewTab === 'regularization' ? 'primary' : 'text'}
                  size="small"
                  sx={sx.subTabBtn(overviewTab === 'regularization')}
                  onClick={() => setOverviewTab('regularization')}
                >
                  My Regularization
                </AppButton>
              )}
              {canViewWorkforce && (
                <AppButton
                  variant={overviewTab === 'workforce' ? 'primary' : 'text'}
                  size="small"
                  sx={sx.subTabBtn(overviewTab === 'workforce')}
                  onClick={() => setOverviewTab('workforce')}
                >
                  Workforce Attendance
                </AppButton>
              )}
            </Box>
          )}
      </Box>

      {activeSection === 'action' && canManageRegularization ? (
        <RegularizationRequestsTab
          workforceRegularizations={workforceRegularizations}
          search={regSearch}
          onChangeSearch={setRegSearch}
          month={regMonth}
          onChangeMonth={setRegMonth}
          year={regYear}
          onChangeYear={setRegYear}
          onClearFilters={() => {
            setRegSearch('');
            setDebouncedRegSearch('');
            setRegMonth('');
          }}
          loading={loading || regLoading}
          actionLoading={actionLoading}
          canApprove={canApproveRegularization}
          canReject={canRejectRegularization}
          onInspectRequest={setViewingRequest}
          onApproveRequest={handleApproveRequest}
          onRejectRequest={setRejectingRequest}
        />
      ) : overviewTab === 'regularization' && canUseSelfAttendance ? (
        <MyRegularizationTab
          myRegularizations={myRegularizations}
          loading={loading}
          onOpenRequestModal={() => setIsRegularizationModalOpen(true)}
          onCancelRequest={setCancellingRequest}
        />
      ) : overviewTab === 'my' && canUseSelfAttendance ? (
        <MyAttendanceTab
          myHistory={myHistory}
          selectedDateStr={selectedDateStr}
          onSelectDate={setSelectedDateStr}
          selectedMonth={myMonth}
          selectedYear={myYear}
          onChangeMonthYear={handleChangeMyMonthYear}
          loading={loading || myLoading}
        />
      ) : canViewWorkforce ? (
        <WorkforceAttendanceTab
          workforceHistory={workforceHistory}
          workforceSearch={workforceSearch}
          onChangeSearch={setWorkforceSearch}
          workforceMonth={workforceMonth}
          onChangeMonth={(m) => {
            setWorkforceMonth(m);
            if (m !== '') setWorkforceDateFilter('');
          }}
          workforceYear={workforceYear}
          onChangeYear={(y) => {
            setWorkforceYear(y);
            if (workforceDateFilter) setWorkforceDateFilter('');
          }}
          workforceDateFilter={workforceDateFilter}
          onChangeDateFilter={(d) => {
            setWorkforceDateFilter(d);
            if (d) setWorkforceMonth('');
          }}
          workforceStatus={workforceStatus}
          onChangeStatus={setWorkforceStatus}
          onClearFilters={() => {
            setWorkforceSearch('');
            setDebouncedWorkforceSearch('');
            setWorkforceMonth('');
            setWorkforceDateFilter('');
            setWorkforceStatus('');
          }}
          loading={loading || workforceLoading}
        />
      ) : null}

      {canUseSelfAttendance && (
        <>
          <RequestRegularizationModal
            open={isRegularizationModalOpen}
            onClose={() => setIsRegularizationModalOpen(false)}
            onSuccess={(msg) => {
              if (msg) {
                setToast({ open: true, message: msg, severity: 'success' });
              }
              loadData();
            }}
          />

          <CancelRegularizationModal
            request={cancellingRequest}
            submitting={cancellingLoading}
            onConfirm={handleCancelConfirm}
            onClose={() => setCancellingRequest(null)}
          />
        </>
      )}

      <RegularizationDetailsModal
        request={viewingRequest}
        canApprove={canApproveRegularization}
        canReject={canRejectRegularization}
        onClose={() => setViewingRequest(null)}
        onApprove={handleApproveRequest}
        onRequestReject={setRejectingRequest}
      />

      <RejectRegularizationModal
        request={rejectingRequest}
        rejectReason={rejectReason}
        onChangeReason={setRejectReason}
        submitting={actionLoading}
        onConfirm={handleRejectConfirm}
        onClose={() => {
          setRejectingRequest(null);
          setRejectReason('');
        }}
      />
    </>
  );
};

export default AttendancePage;
