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
} from './components';
import {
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
  const [cancellingRequest, setCancellingRequest] =
    React.useState<RegularizationRecord | null>(null);
  const [viewingRequest, setViewingRequest] =
    React.useState<RegularizationRecord | null>(null);
  const [rejectingRequest, setRejectingRequest] =
    React.useState<RegularizationRecord | null>(null);

  const nowDate = new Date();
  const currentMonth = nowDate.getMonth() + 1;
  const currentYear = nowDate.getFullYear();
  const todayDateKey = getLocalDateKey(nowDate);

  const [selectedMyMonth, setSelectedMyMonth] = React.useState(currentMonth);
  const [selectedMyYear, setSelectedMyYear] = React.useState(currentYear);
  const [workforceLoading, setWorkforceLoading] = React.useState(false);
  const workforceQueryRef = React.useRef<HospitalAttendanceQueryParams | undefined>(
    undefined,
  );
  const [regLoading, setRegLoading] = React.useState(false);
  const regQueryRef = React.useRef<HospitalRegularizationsQueryParams | undefined>(
    undefined,
  );
  const monthLabel = `${MONTHS_LONG[selectedMyMonth - 1]} ${selectedMyYear}`;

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

      try {
        const [
          todayRes,
          statsRes,
          myRes,
          myRegRes,
          workforceRes,
          workforceRegRes,
        ] = await Promise.allSettled([
          canUseSelfAttendance
            ? getTodayAttendance(todayDateKey)
            : Promise.resolve(null),
          canUseSelfAttendance
            ? getAttendanceStats({
                month: selectedMyMonth,
                year: selectedMyYear,
              })
            : Promise.resolve(null),
          canUseSelfAttendance
            ? getMyAttendance(
                selectedMyMonth !== currentMonth ||
                  selectedMyYear !== currentYear
                  ? { month: selectedMyMonth, year: selectedMyYear }
                  : undefined,
              )
            : Promise.resolve(null),
          canUseSelfAttendance ? getMyRegularizations() : Promise.resolve(null),
          canViewWorkforce
            ? getHospitalAttendance(workforceQueryRef.current)
            : Promise.resolve(null),
          canManageRegularizations
            ? getHospitalRegularizations(regQueryRef.current)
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
        }
        if (workforceRegRes.status === 'fulfilled' && workforceRegRes.value) {
          setWorkforceRegularizations(
            Array.isArray(workforceRegRes.value.data)
              ? workforceRegRes.value.data
              : [],
          );
        }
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
      currentMonth,
      currentYear,
      selectedMyMonth,
      selectedMyYear,
      todayDateKey,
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
      } catch {
        // Silently preserve previous data if transient network error occurs
      }
    },
    [canUseSelfAttendance],
  );

  const handleWorkforceQueryChange = React.useCallback(
    async (params: HospitalAttendanceQueryParams) => {
      workforceQueryRef.current = params;
      if (!canViewWorkforce) return;
      if (isMountedRef.current) setWorkforceLoading(true);
      try {
        const res = await getHospitalAttendance(params);
        if (!isMountedRef.current) return;
        setWorkforceHistory(Array.isArray(res?.data) ? res.data : []);
      } catch {
        // Keep existing list on transient filter error
      } finally {
        if (isMountedRef.current) setWorkforceLoading(false);
      }
    },
    [canViewWorkforce],
  );

  const handleRegularizationQueryChange = React.useCallback(
    async (params: HospitalRegularizationsQueryParams) => {
      regQueryRef.current = params;
      if (!canManageRegularizations) return;
      if (isMountedRef.current) setRegLoading(true);
      try {
        const res = await getHospitalRegularizations(params);
        if (!isMountedRef.current) return;
        setWorkforceRegularizations(
          Array.isArray(res?.data) ? res.data : [],
        );
      } catch {
        // Keep existing list on transient filter error
      } finally {
        if (isMountedRef.current) setRegLoading(false);
      }
    },
    [canManageRegularizations],
  );

  const handleAttendanceAction = React.useCallback(
    async (action: 'in' | 'out') => {
      if (isActionLoading) {
        return;
      }
      setAttendanceActionFeedback(null);
      setIsActionLoading(true);
      try {
        const response =
          action === 'in'
            ? await checkIn({ dateStr: todayDateKey })
            : await checkOut({ dateStr: todayDateKey });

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
        setAttendanceActionFeedback({
          type: 'error',
          message: normalizeApiError(error).message,
        });
      } finally {
        if (isMountedRef.current) {
          setIsActionLoading(false);
        }
      }
    },
    [fetchAttendanceData, isActionLoading, todayDateKey],
  );

  const handleApproveRequest = React.useCallback(
    async (id: string) => {
      if (isActionLoading) {
        return;
      }
      setGeneralActionFeedback(null);
      setIsActionLoading(true);
      try {
        const response = await approveRegularization(id);
        if (!isMountedRef.current) {
          return;
        }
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
    },
    [fetchAttendanceData, isActionLoading],
  );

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
                  onCheckIn={() => handleAttendanceAction('in')}
                  onCheckOut={() => handleAttendanceAction('out')}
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
                onChangeMonthYear={handleChangeMyMonthYear}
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
                onOpenRequestModal={() => setIsRequestModalOpen(true)}
                requests={myRegularizations}
              />
            ) : null}

            {activeSection === 'action' && canManageRegularizations ? (
              <RegularizationRequestsTab
                actionLoading={isActionLoading}
                canApprove={canApproveRegularizations}
                canReject={canRejectRegularizations}
                loading={regLoading}
                onApproveRequest={handleApproveRequest}
                onInspectRequest={setViewingRequest}
                onQueryChange={handleRegularizationQueryChange}
                onRejectRequest={setRejectingRequest}
                requests={workforceRegularizations}
              />
            ) : null}

            {activeSection === 'overview' &&
            overviewTab === 'workforce' &&
            canViewWorkforce ? (
              <WorkforceAttendanceTab
                loading={workforceLoading}
                onQueryChange={handleWorkforceQueryChange}
                records={workforceHistory}
              />
            ) : null}
          </>
        )}
      </View>

      <RequestRegularizationModal
        initialDate={selectedMyDate}
        onClose={() => setIsRequestModalOpen(false)}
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
        onApprove={handleApproveRequest}
        onClose={() => setViewingRequest(null)}
        onRequestReject={setRejectingRequest}
        request={viewingRequest}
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
