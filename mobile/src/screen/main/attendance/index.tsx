import React from 'react';
import { RefreshControl, View } from 'react-native';
import {
  AppAlert,
  AppContainer,
  AppErrorState,
  AppSkeleton,
  AppTabs,
  type AppTabItem,
} from '../../../components/common';
import {
  MonthlyAttendanceCard,
  TodayAttendanceCard,
} from '../../../components/features/attendance';
import { useAppSelector } from '../../../redux';
import {
  approveRegularization,
  checkIn,
  checkOut,
  getAttendanceStats,
  getHospitalAttendance,
  getHospitalRegularizations,
  getMyAttendance,
  getMyRegularizations,
  getTodayAttendance,
  normalizeApiError,
  type AttendanceRecord,
  type AttendanceStatsData,
  type HospitalAttendanceQueryParams,
  type HospitalRegularizationsQueryParams,
  type RegularizationRecord,
  type WorkforceAttendanceRecord,
} from '../../../services/api';
import { colors } from '../../../theme';
import {
  canAccessRule,
  getLocalDateKey,
  MONTHS_LONG,
  PERMISSIONS,
  useFocusRefetch,
} from '../../../utils';
import {
  MyAttendanceTab,
  MyRegularizationTab,
  RegularizationRequestsTab,
  WorkforceAttendanceTab,
  type RegularizationPaginationState,
  type WorkforcePaginationState,
} from './components';
import {
  ApproveRegularizationModal,
  CancelRegularizationModal,
  RegularizationDetailsModal,
  RejectRegularizationModal,
  RequestRegularizationModal,
} from './modal';
import styles from './styles';

type AttendanceTabKey =
  | 'my'
  | 'regularization'
  | 'regularization_requests'
  | 'workforce';

const DEFAULT_ATTENDANCE_STATS: AttendanceStatsData = {
  present: 0,
  halfDay: 0,
  absent: 0,
  onLeave: 0,
  workingDays: 0,
  totalRecords: 0,
  totalWorkingMinutes: 0,
  averageWorkingHoursPerDay: '0.0',
};

function AttendanceScreen() {
  const user = useAppSelector(state => state.auth.user);
  const isMountedRef = React.useRef(true);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Self-service Today's Attendance, Monthly KPIs, My Attendance, and My Regularizations
  // apply strictly to employee accounts (never admin or super_admin).
  const canUseSelfAttendance = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['employee'],
          requiredModule: 'hrms',
          requiredPermission: PERMISSIONS.ATTENDANCE_VIEW_OWN,
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  // Workforce Governance (for Admin + Employees such as Priya with assigned Management permissions)
  const canViewWorkforce = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredModule: 'hrms',
          requiredAnyPermission: [
            PERMISSIONS.ATTENDANCE_VIEW,
            PERMISSIONS.ATTENDANCE_MANAGE,
          ],
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canManageRegularizations = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredModule: 'hrms',
          requiredAnyPermission: [
            PERMISSIONS.REGULARIZATION_VIEW,
            PERMISSIONS.REGULARIZATION_APPROVE,
            PERMISSIONS.REGULARIZATION_REJECT,
            PERMISSIONS.REGULARIZATION_MANAGE,
            PERMISSIONS.ATTENDANCE_VIEW,
            PERMISSIONS.ATTENDANCE_MANAGE,
          ],
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canApproveRegularizations = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredModule: 'hrms',
          requiredAnyPermission: [
            PERMISSIONS.REGULARIZATION_APPROVE,
            PERMISSIONS.REGULARIZATION_MANAGE,
            PERMISSIONS.ATTENDANCE_MANAGE,
          ],
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canRejectRegularizations = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['admin', 'employee'],
          requiredModule: 'hrms',
          requiredAnyPermission: [
            PERMISSIONS.REGULARIZATION_REJECT,
            PERMISSIONS.REGULARIZATION_MANAGE,
            PERMISSIONS.ATTENDANCE_MANAGE,
          ],
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const sectionTabs = React.useMemo<AppTabItem[]>(() => {
    const items: AppTabItem[] = [];
    if (canUseSelfAttendance || canViewWorkforce) {
      items.push({ label: 'Attendance', value: 'overview' });
    }
    if (canManageRegularizations) {
      items.push({ label: 'Action', value: 'action' });
    }
    return items;
  }, [canUseSelfAttendance, canViewWorkforce, canManageRegularizations]);

  const overviewSubTabs = React.useMemo<AppTabItem[]>(() => {
    const items: AppTabItem[] = [];
    if (canUseSelfAttendance) {
      items.push({ label: 'My Attendance', value: 'my' });
      items.push({ label: 'My Regularization', value: 'regularization' });
    }
    if (canViewWorkforce) {
      items.push({ label: 'Workforce Attendance', value: 'workforce' });
    }
    return items;
  }, [canUseSelfAttendance, canViewWorkforce]);

  const defaultSection: 'overview' | 'action' =
    !canUseSelfAttendance && canManageRegularizations ? 'action' : 'overview';
  const [activeSection, setActiveSection] = React.useState<'overview' | 'action'>(
    defaultSection,
  );
  const [overviewTab, setOverviewTab] = React.useState<AttendanceTabKey>(
    (overviewSubTabs[0]?.value ?? 'my') as AttendanceTabKey,
  );

  React.useEffect(() => {
    if (
      sectionTabs.length > 0 &&
      !sectionTabs.some(tab => tab.value === activeSection)
    ) {
      setActiveSection(sectionTabs[0].value as 'overview' | 'action');
    }
    if (
      overviewSubTabs.length > 0 &&
      !overviewSubTabs.some(tab => tab.value === overviewTab)
    ) {
      setOverviewTab(overviewSubTabs[0].value as AttendanceTabKey);
    }
  }, [sectionTabs, activeSection, overviewSubTabs, overviewTab]);

  const [todayAttendance, setTodayAttendance] =
    React.useState<AttendanceRecord | null>(null);
  const [monthlyStats, setMonthlyStats] = React.useState<AttendanceStatsData>(
    DEFAULT_ATTENDANCE_STATS,
  );
  const [myHistory, setMyHistory] = React.useState<AttendanceRecord[]>([]);
  const [myRegularizations, setMyRegularizations] = React.useState<
    RegularizationRecord[]
  >([]);
  const [workforceHistory, setWorkforceHistory] = React.useState<
    WorkforceAttendanceRecord[]
  >([]);
  const [workforceRegularizations, setWorkforceRegularizations] =
    React.useState<RegularizationRecord[]>([]);

  const [selectedMyDate, setSelectedMyDate] = React.useState<Date | null>(
    () => new Date(),
  );
  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [isActionLoading, setIsActionLoading] = React.useState(false);
  const [attendanceActionFeedback, setAttendanceActionFeedback] = React.useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [generalActionFeedback, setGeneralActionFeedback] = React.useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [isRequestModalOpen, setIsRequestModalOpen] = React.useState(false);
  const [requestModalInitialDate, setRequestModalInitialDate] =
    React.useState<Date | null>(null);
  const [cancellingRequest, setCancellingRequest] =
    React.useState<RegularizationRecord | null>(null);
  const [viewingRequest, setViewingRequest] =
    React.useState<RegularizationRecord | null>(null);
  const [approvingRequest, setApprovingRequest] =
    React.useState<RegularizationRecord | null>(null);
  const [rejectingRequest, setRejectingRequest] =
    React.useState<RegularizationRecord | null>(null);

  const [nowTick] = React.useState(() => new Date());
  const currentMonth = nowTick.getMonth() + 1;
  const currentYear = nowTick.getFullYear();

  const [selectedMyMonth, setSelectedMyMonth] = React.useState(currentMonth);
  const [selectedMyYear, setSelectedMyYear] = React.useState(currentYear);
  const [myLoading, setMyLoading] = React.useState(false);

  const [workforceSearch, setWorkforceSearch] = React.useState('');
  const [debouncedWorkforceSearch, setDebouncedWorkforceSearch] = React.useState('');
  const [workforceMonth, setWorkforceMonth] = React.useState(() =>
    String(new Date().getMonth() + 1),
  );
  const [workforceYear, setWorkforceYear] = React.useState(() =>
    String(new Date().getFullYear()),
  );
  const [workforceStatus, setWorkforceStatus] = React.useState('');
  const [workforceDate, setWorkforceDate] = React.useState<Date | null>(
    () => new Date(),
  );
  const [workforcePage, setWorkforcePage] = React.useState(1);
  const [workforceMeta, setWorkforceMeta] =
    React.useState<WorkforcePaginationState>({
      page: 1,
      limit: 100,
      total: 0,
      totalPages: 1,
    });
  const [hospitalStats, setHospitalStats] =
    React.useState<AttendanceStatsData | null>(null);
  const [workforceLoading, setWorkforceLoading] = React.useState(false);

  const [regSearch, setRegSearch] = React.useState('');
  const [debouncedRegSearch, setDebouncedRegSearch] = React.useState('');
  const [regMonth, setRegMonth] = React.useState('');
  const [regYear, setRegYear] = React.useState(() =>
    String(new Date().getFullYear()),
  );
  const [regStatus, setRegStatus] = React.useState('ALL');
  const [regPage, setRegPage] = React.useState(1);
  const [regMeta, setRegMeta] = React.useState<RegularizationPaginationState>({
    page: 1,
    limit: 100,
    total: 0,
    totalPages: 1,
  });
  const [regLoading, setRegLoading] = React.useState(false);
  const hasLoadedRef = React.useRef(false);

  const monthLabel = `${MONTHS_LONG[selectedMyMonth - 1]} ${selectedMyYear}`;

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setWorkforcePage(1);
      setDebouncedWorkforceSearch(workforceSearch.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [workforceSearch]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setRegPage(1);
      setDebouncedRegSearch(regSearch.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [regSearch]);

  const workforceDateKey = React.useMemo(
    () => (workforceDate ? getLocalDateKey(workforceDate) : ''),
    [workforceDate],
  );

  const buildWorkforceQueryParams = React.useCallback(
    (): HospitalAttendanceQueryParams => ({
      page: workforcePage,
      limit: 100,
      includeAbsent: true,
      ...(workforceDateKey ? { dateStr: workforceDateKey } : {}),
      ...(!workforceDateKey && workforceMonth
        ? { month: Number(workforceMonth) }
        : {}),
      ...(!workforceDateKey && workforceYear
        ? { year: Number(workforceYear) }
        : {}),
      ...(workforceStatus ? { status: workforceStatus } : {}),
      ...(debouncedWorkforceSearch ? { search: debouncedWorkforceSearch } : {}),
    }),
    [
      workforcePage,
      workforceDateKey,
      workforceMonth,
      workforceYear,
      workforceStatus,
      debouncedWorkforceSearch,
    ],
  );

  const buildWorkforceStatsParams = React.useCallback(
    () => ({
      scope: 'hospital' as const,
      includeAbsent: true,
      ...(workforceDateKey ? { dateStr: workforceDateKey } : {}),
      ...(!workforceDateKey && workforceMonth
        ? { month: Number(workforceMonth) }
        : {}),
      ...(!workforceDateKey && workforceYear
        ? { year: Number(workforceYear) }
        : {}),
      ...(debouncedWorkforceSearch ? { search: debouncedWorkforceSearch } : {}),
    }),
    [
      workforceDateKey,
      workforceMonth,
      workforceYear,
      debouncedWorkforceSearch,
    ],
  );

  const buildRegQueryParams = React.useCallback(
    (): HospitalRegularizationsQueryParams => ({
      page: regPage,
      limit: 100,
      ...(regMonth ? { month: Number(regMonth) } : {}),
      ...(regYear ? { year: Number(regYear) } : {}),
      ...(regStatus && regStatus !== 'ALL' ? { status: regStatus } : {}),
      ...(debouncedRegSearch ? { search: debouncedRegSearch } : {}),
    }),
    [regPage, regMonth, regYear, regStatus, debouncedRegSearch],
  );

  const latestQueriesRef = React.useRef({
    selectedMyMonth,
    selectedMyYear,
    buildWorkforceQueryParams,
    buildWorkforceStatsParams,
    buildRegQueryParams,
  });

  React.useEffect(() => {
    latestQueriesRef.current = {
      selectedMyMonth,
      selectedMyYear,
      buildWorkforceQueryParams,
      buildWorkforceStatsParams,
      buildRegQueryParams,
    };
  }, [
    selectedMyMonth,
    selectedMyYear,
    buildWorkforceQueryParams,
    buildWorkforceStatsParams,
    buildRegQueryParams,
  ]);

  const fetchAttendanceData = React.useCallback(
    async (refresh = false) => {
      if (
        !canUseSelfAttendance &&
        !canViewWorkforce &&
        !canManageRegularizations
      ) {
        if (isMountedRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
        return;
      }

      if (isMountedRef.current) {
        if (refresh) {
          setIsRefreshing(true);
        }
        setLoadError(null);
      }

      const {
        selectedMyMonth: curMyMonth,
        selectedMyYear: curMyYear,
        buildWorkforceQueryParams: getWfParams,
        buildWorkforceStatsParams: getWfStatsParams,
        buildRegQueryParams: getRegParams,
      } = latestQueriesRef.current;
      const liveTodayKey = getLocalDateKey(new Date());

      try {
        const [
          todayRes,
          statsRes,
          myRes,
          myRegRes,
          workforceRes,
          workforceStatsRes,
          workforceRegRes,
        ] = await Promise.allSettled([
          canUseSelfAttendance
            ? getTodayAttendance(liveTodayKey)
            : Promise.resolve(null),
          canUseSelfAttendance
            ? getAttendanceStats({
                month: curMyMonth,
                year: curMyYear,
              })
            : Promise.resolve(null),
          canUseSelfAttendance
            ? getMyAttendance({ month: curMyMonth, year: curMyYear })
            : Promise.resolve(null),
          canUseSelfAttendance ? getMyRegularizations() : Promise.resolve(null),
          canViewWorkforce
            ? getHospitalAttendance(getWfParams())
            : Promise.resolve(null),
          canViewWorkforce
            ? getAttendanceStats(getWfStatsParams())
            : Promise.resolve(null),
          canManageRegularizations
            ? getHospitalRegularizations(getRegParams())
            : Promise.resolve(null),
        ]);

        if (!isMountedRef.current) {
          return;
        }

        const rejected = [
          todayRes,
          statsRes,
          myRes,
          myRegRes,
          workforceRes,
          workforceRegRes,
        ].filter(
          (res): res is PromiseRejectedResult => res.status === 'rejected',
        );

        const fulfilledCount = [
          todayRes,
          statsRes,
          myRes,
          myRegRes,
          workforceRes,
          workforceRegRes,
        ].filter(
          res => res.status === 'fulfilled' && res.value !== null,
        ).length;

        if (rejected.length > 0 && fulfilledCount === 0) {
          setLoadError(normalizeApiError(rejected[0].reason).message);
          return;
        }

        if (todayRes.status === 'fulfilled' && todayRes.value) {
          setTodayAttendance(todayRes.value.data ?? null);
        }
        if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
          setMonthlyStats(statsRes.value.data);
        }
        if (myRes.status === 'fulfilled' && myRes.value) {
          setMyHistory(
            Array.isArray(myRes.value.data) ? myRes.value.data : [],
          );
        }
        if (myRegRes.status === 'fulfilled' && myRegRes.value) {
          setMyRegularizations(
            Array.isArray(myRegRes.value.data) ? myRegRes.value.data : [],
          );
        }
        if (workforceRes.status === 'fulfilled' && workforceRes.value) {
          setWorkforceHistory(
            Array.isArray(workforceRes.value.data)
              ? workforceRes.value.data
              : [],
          );
          if (workforceRes.value.meta) {
            setWorkforceMeta({
              page: workforceRes.value.meta.page ?? 1,
              limit: workforceRes.value.meta.limit ?? 100,
              total: workforceRes.value.meta.total ?? 0,
              totalPages: workforceRes.value.meta.totalPages ?? 1,
            });
          }
        }
        if (
          workforceStatsRes.status === 'fulfilled' &&
          workforceStatsRes.value?.data
        ) {
          setHospitalStats(workforceStatsRes.value.data);
        }
        if (workforceRegRes.status === 'fulfilled' && workforceRegRes.value) {
          setWorkforceRegularizations(
            Array.isArray(workforceRegRes.value.data)
              ? workforceRegRes.value.data
              : [],
          );
          if (workforceRegRes.value.meta) {
            setRegMeta({
              page: workforceRegRes.value.meta.page ?? 1,
              limit: workforceRegRes.value.meta.limit ?? 100,
              total: workforceRegRes.value.meta.total ?? 0,
              totalPages: workforceRegRes.value.meta.totalPages ?? 1,
            });
          }
        }
        hasLoadedRef.current = true;
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [
      canManageRegularizations,
      canUseSelfAttendance,
      canViewWorkforce,
    ],
  );

  const refetchAttendanceData = React.useCallback(() => {
    fetchAttendanceData(false);
  }, [fetchAttendanceData]);

  useFocusRefetch(refetchAttendanceData);

  const handleChangeMyMonthYear = React.useCallback(
    async (nextMonth: number, nextYear: number) => {
      setSelectedMyMonth(nextMonth);
      setSelectedMyYear(nextYear);
      const now = new Date();
      const targetDate =
        now.getMonth() + 1 === nextMonth && now.getFullYear() === nextYear
          ? now
          : new Date(nextYear, nextMonth - 1, 1);
      setSelectedMyDate(targetDate);

      if (!canUseSelfAttendance) return;
      setMyLoading(true);
      try {
        const [statsRes, myRes] = await Promise.allSettled([
          getAttendanceStats({ month: nextMonth, year: nextYear }),
          getMyAttendance({ month: nextMonth, year: nextYear }),
        ]);
        if (!isMountedRef.current) return;
        if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
          setMonthlyStats(statsRes.value.data);
        }
        if (myRes.status === 'fulfilled' && Array.isArray(myRes.value?.data)) {
          setMyHistory(myRes.value.data);
        }
      } catch (error) {
        if (isMountedRef.current) {
          setGeneralActionFeedback({
            type: 'error',
            message: normalizeApiError(error).message,
          });
        }
      } finally {
        if (isMountedRef.current) setMyLoading(false);
      }
    },
    [canUseSelfAttendance],
  );

  React.useEffect(() => {
    if (!hasLoadedRef.current || !canViewWorkforce) {
      return undefined;
    }
    let active = true;
    setWorkforceLoading(true);
    Promise.allSettled([
      getHospitalAttendance(buildWorkforceQueryParams()),
      getAttendanceStats(buildWorkforceStatsParams()),
    ])
      .then(([wfRes, wfStatsRes]) => {
        if (!active || !isMountedRef.current) return;
        if (wfRes.status === 'fulfilled' && wfRes.value) {
          setWorkforceHistory(
            Array.isArray(wfRes.value.data) ? wfRes.value.data : [],
          );
          if (wfRes.value.meta) {
            setWorkforceMeta({
              page: wfRes.value.meta.page ?? 1,
              limit: wfRes.value.meta.limit ?? 100,
              total: wfRes.value.meta.total ?? 0,
              totalPages: wfRes.value.meta.totalPages ?? 1,
            });
          }
        } else if (wfRes.status === 'rejected') {
          setGeneralActionFeedback({
            type: 'error',
            message: normalizeApiError(wfRes.reason).message,
          });
        }
        if (wfStatsRes.status === 'fulfilled' && wfStatsRes.value?.data) {
          setHospitalStats(wfStatsRes.value.data);
        }
      })
      .finally(() => {
        if (active && isMountedRef.current) {
          setWorkforceLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [canViewWorkforce, buildWorkforceQueryParams, buildWorkforceStatsParams]);

  React.useEffect(() => {
    if (!hasLoadedRef.current || !canManageRegularizations) {
      return undefined;
    }
    let active = true;
    setRegLoading(true);
    getHospitalRegularizations(buildRegQueryParams())
      .then(res => {
        if (!active || !isMountedRef.current) return;
        setWorkforceRegularizations(Array.isArray(res?.data) ? res.data : []);
        if (res?.meta) {
          setRegMeta({
            page: res.meta.page ?? 1,
            limit: res.meta.limit ?? 100,
            total: res.meta.total ?? 0,
            totalPages: res.meta.totalPages ?? 1,
          });
        }
      })
      .catch(error => {
        if (!active || !isMountedRef.current) return;
        setGeneralActionFeedback({
          type: 'error',
          message: normalizeApiError(error).message,
        });
      })
      .finally(() => {
        if (active && isMountedRef.current) {
          setRegLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [canManageRegularizations, buildRegQueryParams]);

  const handleAttendanceAction = React.useCallback(
    async (action: 'in' | 'out', payload?: { notes?: string }) => {
      if (isActionLoading) {
        return;
      }
      setAttendanceActionFeedback(null);
      setIsActionLoading(true);
      const liveTodayKey = getLocalDateKey(new Date());
      try {
        const requestBody = {
          dateStr: liveTodayKey,
          ...(payload?.notes ? { notes: payload.notes } : {}),
        };
        const response =
          action === 'in'
            ? await checkIn(requestBody)
            : await checkOut(requestBody);

        if (!isMountedRef.current) {
          return;
        }
        if (response.data) {
          setTodayAttendance(response.data);
        }
        const message = response.message?.trim();
        if (message) {
          setAttendanceActionFeedback({ type: 'success', message });
        }
        await fetchAttendanceData(false);
      } catch (error) {
        if (!isMountedRef.current) {
          return;
        }
        const normalized = normalizeApiError(error);
        setAttendanceActionFeedback({
          type: 'error',
          message: normalized.message,
        });
        if (normalized.statusCode === 400 || normalized.statusCode === 409) {
          await fetchAttendanceData(false);
        }
      } finally {
        if (isMountedRef.current) {
          setIsActionLoading(false);
        }
      }
    },
    [fetchAttendanceData, isActionLoading],
  );

  const handleConfirmApprove = React.useCallback(async () => {
    if (!approvingRequest?._id || isActionLoading) {
      return;
    }
    setGeneralActionFeedback(null);
    setIsActionLoading(true);
    try {
      const response = await approveRegularization(approvingRequest._id);
      if (!isMountedRef.current) {
        return;
      }
      setApprovingRequest(null);
      const message = response.message?.trim();
      if (message) {
        setGeneralActionFeedback({ type: 'success', message });
      }
      await fetchAttendanceData(false);
    } catch (error) {
      if (!isMountedRef.current) {
        return;
      }
      setGeneralActionFeedback({
        type: 'error',
        message: normalizeApiError(error).message,
      });
    } finally {
      if (isMountedRef.current) {
        setIsActionLoading(false);
      }
    }
  }, [approvingRequest, fetchAttendanceData, isActionLoading]);

  const handleActionSuccess = React.useCallback(
    (message?: string) => {
      if (message) {
        setGeneralActionFeedback({ type: 'success', message });
      }
      fetchAttendanceData(false);
    },
    [fetchAttendanceData],
  );

  return (
    <AppContainer
      backgroundColor="background"
      contentContainerStyle={styles.scrollContent}
      edges={['left', 'right', 'bottom']}
      paddingHorizontal="lg"
      refreshControl={
        <RefreshControl
          colors={[colors.primary]}
          onRefresh={() => fetchAttendanceData(true)}
          refreshing={isRefreshing}
          tintColor={colors.primary}
        />
      }
      scrollable
      showsVerticalScrollIndicator={false}
      testID="attendance-screen"
    >
      <View style={styles.content}>
        {generalActionFeedback ? (
          <AppAlert
            message={generalActionFeedback.message}
            testID={`attendance-action-feedback-${generalActionFeedback.type}`}
            variant={generalActionFeedback.type}
          />
        ) : null}

        {isLoading ? (
          <View style={styles.skeletonStack} testID="attendance-loading">
            <AppSkeleton borderRadius="xl" height={160} />
            <AppSkeleton borderRadius="xl" height={120} />
            <AppSkeleton borderRadius="xl" height={180} />
          </View>
        ) : loadError ? (
          <AppErrorState
            message={loadError}
            onRetry={() => fetchAttendanceData(true)}
            retryLabel="Try Again"
            testID="attendance-error-state"
            title="Unable to load attendance"
          />
        ) : (
          <>
            {canUseSelfAttendance ? (
              <>
                <TodayAttendanceCard
                  actionFeedback={attendanceActionFeedback}
                  attendance={todayAttendance}
                  isActionLoading={isActionLoading}
                  onCheckIn={payload => handleAttendanceAction('in', payload)}
                  onCheckOut={payload => handleAttendanceAction('out', payload)}
                  testIDPrefix="attendance"
                />

                <MonthlyAttendanceCard
                  monthLabel={monthLabel}
                  stats={monthlyStats}
                  testIDPrefix="attendance"
                />
              </>
            ) : null}

            {sectionTabs.length > 0 ? (
              <View style={styles.tabsContainer}>
                <AppTabs
                  onChange={val =>
                    setActiveSection(val as 'overview' | 'action')
                  }
                  tabs={sectionTabs}
                  testID="attendance-section-tabs"
                  value={activeSection}
                  variant="underline"
                />
              </View>
            ) : null}

            {activeSection === 'overview' && overviewSubTabs.length > 0 ? (
              <View style={styles.subTabsContainer}>
                <AppTabs
                  onChange={val => setOverviewTab(val as AttendanceTabKey)}
                  tabs={overviewSubTabs}
                  testID="attendance-overview-tabs"
                  value={overviewTab}
                  variant="pill"
                />
              </View>
            ) : null}

            {activeSection === 'overview' &&
            overviewTab === 'my' &&
            canUseSelfAttendance ? (
              <MyAttendanceTab
                loading={myLoading}
                onChangeMonthYear={handleChangeMyMonthYear}
                onRequestRegularizationForDate={date => {
                  setRequestModalInitialDate(date);
                  setIsRequestModalOpen(true);
                }}
                onSelectDate={setSelectedMyDate}
                records={myHistory}
                selectedDate={selectedMyDate}
                selectedMonth={selectedMyMonth}
                selectedYear={selectedMyYear}
              />
            ) : null}

            {activeSection === 'overview' &&
            overviewTab === 'regularization' &&
            canUseSelfAttendance ? (
              <MyRegularizationTab
                onCancelRequest={setCancellingRequest}
                onInspectRequest={setViewingRequest}
                onOpenRequestModal={() => {
                  setRequestModalInitialDate(null);
                  setIsRequestModalOpen(true);
                }}
                requests={myRegularizations}
              />
            ) : null}

            {activeSection === 'action' && canManageRegularizations ? (
              <RegularizationRequestsTab
                actionLoading={isActionLoading}
                canApprove={canApproveRegularizations}
                canReject={canRejectRegularizations}
                loading={regLoading}
                onApproveRequest={setApprovingRequest}
                onChangeMonth={val => {
                  setRegPage(1);
                  setRegMonth(val);
                }}
                onChangeSearch={setRegSearch}
                onChangeStatusFilter={val => {
                  setRegPage(1);
                  setRegStatus(val);
                }}
                onChangeYear={val => {
                  setRegPage(1);
                  setRegYear(val);
                }}
                onClearFilters={() => {
                  setRegSearch('');
                  setDebouncedRegSearch('');
                  setRegMonth('');
                  setRegStatus('ALL');
                  setRegPage(1);
                }}
                onInspectRequest={setViewingRequest}
                onPageChange={setRegPage}
                onRejectRequest={setRejectingRequest}
                pagination={regMeta}
                requests={workforceRegularizations}
                searchQuery={regSearch}
                selectedMonth={regMonth}
                selectedYear={regYear}
                statusFilter={regStatus}
              />
            ) : null}

            {activeSection === 'overview' &&
            overviewTab === 'workforce' &&
            canViewWorkforce ? (
              <WorkforceAttendanceTab
                dateFilter={workforceDate}
                hospitalStats={hospitalStats}
                loading={workforceLoading}
                onChangeDateFilter={val => {
                  setWorkforcePage(1);
                  setWorkforceDate(val);
                  if (val) {
                    setWorkforceMonth(String(val.getMonth() + 1));
                    setWorkforceYear(String(val.getFullYear()));
                  }
                }}
                onChangeMonth={val => {
                  setWorkforcePage(1);
                  setWorkforceMonth(val);
                  setWorkforceDate(null);
                }}
                onChangeSearch={setWorkforceSearch}
                onChangeStatus={val => {
                  setWorkforcePage(1);
                  setWorkforceStatus(val);
                }}
                onChangeYear={val => {
                  setWorkforcePage(1);
                  setWorkforceYear(val);
                  setWorkforceDate(null);
                }}
                onClearFilters={() => {
                  setWorkforceSearch('');
                  setDebouncedWorkforceSearch('');
                  setWorkforceMonth('');
                  setWorkforceStatus('');
                  setWorkforceDate(null);
                  setWorkforcePage(1);
                }}
                onPageChange={setWorkforcePage}
                pagination={workforceMeta}
                records={workforceHistory}
                searchQuery={workforceSearch}
                selectedMonth={workforceMonth}
                selectedYear={workforceYear}
                statusFilter={workforceStatus}
              />
            ) : null}
          </>
        )}
      </View>

      <RequestRegularizationModal
        initialDate={requestModalInitialDate ?? selectedMyDate}
        onClose={() => {
          setIsRequestModalOpen(false);
          setRequestModalInitialDate(null);
        }}
        onSuccess={handleActionSuccess}
        visible={isRequestModalOpen}
      />

      <CancelRegularizationModal
        onClose={() => setCancellingRequest(null)}
        onSuccess={handleActionSuccess}
        request={cancellingRequest}
      />

      <RegularizationDetailsModal
        actionLoading={isActionLoading}
        canApprove={canApproveRegularizations}
        canReject={canRejectRegularizations}
        onApprove={setApprovingRequest}
        onClose={() => setViewingRequest(null)}
        onRequestReject={setRejectingRequest}
        request={viewingRequest}
      />

      <ApproveRegularizationModal
        onClose={() => setApprovingRequest(null)}
        onConfirm={handleConfirmApprove}
        request={approvingRequest}
        submitting={isActionLoading}
      />

      <RejectRegularizationModal
        onClose={() => setRejectingRequest(null)}
        onSuccess={handleActionSuccess}
        request={rejectingRequest}
      />
    </AppContainer>
  );
}

export default AttendanceScreen;
