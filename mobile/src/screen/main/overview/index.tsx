import React from 'react';
import { RefreshControl, View } from 'react-native';
import { NavigationContext } from '@react-navigation/native';
import { AppContainer } from '../../../components/common';
import type { MainDrawerRouteName } from '../../../navigation/routes';
import { useAppSelector } from '../../../redux';
import {
  checkIn,
  checkOut,
  getAttendanceStats,
  getHospitalOverview,
  getLeaveStats,
  getMyLeaves,
  getMyRegularizations,
  getMyRoster,
  getSuperAdminHospitals,
  getTodayAttendance,
  listEmployees,
  normalizeApiError,
  type AttendanceRecord,
  type AttendanceStatsData,
  type HospitalOverviewQueues,
  type HospitalOverviewStats,
  type HospitalRecord,
  type LeaveRecord,
  type MyRosterAssignment,
  type RegularizationRecord,
  type SuperAdminHospitalRecord,
} from '../../../services/api';
import { colors } from '../../../theme';
import {
  canAccessRule,
  getLocalDateKey,
  getRoleDisplayName,
  hasPermission,
  MONTHS_LONG,
  PERMISSIONS,
  useFocusRefetch,
} from '../../../utils';
import {
  AdminOverviewView,
  EmployeeOverviewView,
  SuperAdminOverviewView,
  WelcomeCard,
  type AttendanceOverviewData,
  type LeaveOverviewData,
  type WorkforcePositionCount,
} from './components';
import styles from './styles';

const DEFAULT_ATTENDANCE_STATS: AttendanceStatsData = {
  present: 0,
  halfDay: 0,
  absent: 0,
  workingDays: 0,
  totalRecords: 0,
  totalWorkingMinutes: 0,
  averageWorkingHoursPerDay: '0.0',
};

const DEFAULT_HOSPITAL_STATS: HospitalOverviewStats = {
  totalEmployees: 0,
  activeEmployees: 0,
  pendingLeaves: 0,
  todayAttendance: 0,
  todayRosterAssigned: 0,
  pendingRegularizations: 0,
};

function OverviewScreen() {
  const user = useAppSelector(state => state.auth.user);
  const navigation = React.useContext(NavigationContext);
  const isMountedRef = React.useRef(true);
  const hasLoadedRef = React.useRef(false);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [todayAttendance, setTodayAttendance] =
    React.useState<AttendanceRecord | null>(null);
  const [rosterDuties, setRosterDuties] = React.useState<MyRosterAssignment[]>(
    [],
  );
  const [monthlyAttendance, setMonthlyAttendance] =
    React.useState<AttendanceStatsData>(DEFAULT_ATTENDANCE_STATS);
  const [myLeaves, setMyLeaves] = React.useState<LeaveRecord[]>([]);
  const [myRegularizations, setMyRegularizations] = React.useState<
    RegularizationRecord[]
  >([]);
  const [hospitalInfo, setHospitalInfo] = React.useState<HospitalRecord | null>(
    null,
  );
  const [hospitalStats, setHospitalStats] =
    React.useState<HospitalOverviewStats>(DEFAULT_HOSPITAL_STATS);
  const [hospitalQueues, setHospitalQueues] =
    React.useState<HospitalOverviewQueues>({});
  const [superAdminHospitals, setSuperAdminHospitals] = React.useState<
    SuperAdminHospitalRecord[]
  >([]);
  const [workforceGraphData, setWorkforceGraphData] = React.useState<
    WorkforcePositionCount[]
  >([]);
  const [attendanceGraphData, setAttendanceGraphData] =
    React.useState<AttendanceOverviewData | null>(null);
  const [leaveGraphData, setLeaveGraphData] =
    React.useState<LeaveOverviewData | null>(null);

  const [isLoading, setIsLoading] = React.useState(false);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [isActionLoading, setIsActionLoading] = React.useState(false);
  const [actionFeedback, setActionFeedback] = React.useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const nowDate = new Date();
  const currentMonth = nowDate.getMonth() + 1;
  const currentYear = nowDate.getFullYear();
  const todayDateKey = getLocalDateKey(nowDate);

  const [selectedMonth, setSelectedMonth] = React.useState(currentMonth);
  const [selectedYear, setSelectedYear] = React.useState(currentYear);
  const monthLabel = `${MONTHS_LONG[selectedMonth - 1]} ${selectedYear}`;
  const isCurrentMonth =
    selectedMonth === currentMonth && selectedYear === currentYear;

  const handleResetCurrentMonth = React.useCallback(() => {
    setSelectedMonth(currentMonth);
    setSelectedYear(currentYear);
  }, [currentMonth, currentYear]);

  const isEmployee = user?.role === 'employee';
  const isAdmin = user?.role === 'admin';
  const isSuperAdmin = user?.role === 'super_admin';

  // Self-service Today's Attendance (Check-In/Out) is strictly for employees
  // with HRMS access + ATTENDANCE_VIEW_OWN (never admin or super_admin).
  const canViewTodayAttendance = React.useMemo(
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

  const canViewMonthlyAttendance = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['employee'],
          requiredModule: 'hrms',
          requiredAnyPermission: [
            PERMISSIONS.ATTENDANCE_VIEW_OWN,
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

  const canViewMyRoster = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['employee'],
          requiredModule: 'hrms',
          requiredAnyPermission: [
            PERMISSIONS.ROSTER_VIEW_OWN,
            PERMISSIONS.ROSTER_VIEW,
            PERMISSIONS.ROSTER_MANAGE,
          ],
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canViewMyLeaves = React.useMemo(
    () =>
      canAccessRule(
        {
          allowedRoles: ['employee'],
          requiredModule: 'hrms',
          requiredAnyPermission: [
            PERMISSIONS.LEAVE_VIEW_OWN,
            PERMISSIONS.LEAVE_APPLY,
            PERMISSIONS.LEAVE_VIEW,
            PERMISSIONS.LEAVE_MANAGE,
          ],
        },
        user?.role,
        user?.permissions,
        user?.modules,
      ),
    [user?.role, user?.permissions, user?.modules],
  );

  const canViewWorkforceAttendance =
    isAdmin ||
    hasPermission(
      PERMISSIONS.ATTENDANCE_VIEW,
      user?.role,
      user?.permissions,
    ) ||
    hasPermission(
      PERMISSIONS.ATTENDANCE_MANAGE,
      user?.role,
      user?.permissions,
    );

  const canViewWorkforceLeaves =
    isAdmin ||
    hasPermission(PERMISSIONS.LEAVE_VIEW, user?.role, user?.permissions) ||
    hasPermission(
      PERMISSIONS.LEAVE_VIEW_WORKFORCE,
      user?.role,
      user?.permissions,
    );

  const canViewRosterModule =
    isAdmin ||
    hasPermission(PERMISSIONS.ROSTER_VIEW, user?.role, user?.permissions) ||
    hasPermission(PERMISSIONS.ROSTER_MANAGE, user?.role, user?.permissions);

  const canViewWorkforceGraph =
    !isSuperAdmin &&
    hasPermission(PERMISSIONS.EMPLOYEE_VIEW, user?.role, user?.permissions);
  const canViewAttendanceGraph =
    !isSuperAdmin &&
    hasPermission(PERMISSIONS.ATTENDANCE_VIEW, user?.role, user?.permissions);
  const canViewLeaveGraph =
    !isSuperAdmin &&
    hasPermission(PERMISSIONS.LEAVE_VIEW, user?.role, user?.permissions);

  const hasAnyEmployeeCard =
    canViewTodayAttendance ||
    canViewMyRoster ||
    canViewMonthlyAttendance ||
    canViewMyLeaves;

  const canPullRefresh =
    isSuperAdmin || isAdmin || (isEmployee && hasAnyEmployeeCard);

  const handleNavigate = React.useCallback(
    (routeName: MainDrawerRouteName) => {
      if (navigation && typeof navigation.navigate === 'function') {
        navigation.navigate(routeName);
      }
    },
    [navigation],
  );

  const fetchOverviewData = React.useCallback(
    async (refresh = false) => {
      if (
        isEmployee &&
        !hasAnyEmployeeCard &&
        !canViewWorkforceGraph &&
        !canViewAttendanceGraph &&
        !canViewLeaveGraph
      ) {
        return;
      }

      if (refresh && isMountedRef.current) {
        setIsRefreshing(true);
      } else if (!hasLoadedRef.current && (isAdmin || isSuperAdmin) && isMountedRef.current) {
        setIsLoading(true);
      }
      if (isMountedRef.current) {
        setLoadError(null);
      }

      try {
        if (isSuperAdmin) {
          const response = await getSuperAdminHospitals();
          if (!isMountedRef.current) {
            return;
          }
          setSuperAdminHospitals(
            Array.isArray(response?.data) ? response.data : [],
          );
          hasLoadedRef.current = true;
          return;
        }

        const graphTasks: Promise<void>[] = [];

        if (!isAdmin && canViewWorkforceGraph) {
          graphTasks.push(
            listEmployees({ limit: 100 })
              .then(res => {
                if (!isMountedRef.current) return;
                const empList = res?.data?.employees ?? [];
                const counts: Record<string, number> = {};
                if (Array.isArray(empList)) {
                  empList.forEach(emp => {
                    const posName =
                      (typeof emp.positionId === 'object' &&
                        emp.positionId?.name) ||
                      (typeof emp.userId === 'object' && emp.userId?.role
                        ? String(emp.userId.role).toUpperCase()
                        : 'Staff');
                    counts[posName] = (counts[posName] || 0) + 1;
                  });
                }
                const formatted = Object.keys(counts)
                  .map(position => ({ position, count: counts[position] }))
                  .sort((a, b) => b.count - a.count);
                setWorkforceGraphData(formatted);
              })
              .catch(() => {}),
          );
        }

        if (canViewAttendanceGraph) {
          graphTasks.push(
            getAttendanceStats({
              scope: 'hospital',
              month: selectedMonth,
              year: selectedYear,
            })
              .then(res => {
                if (!isMountedRef.current) return;
                const d = res?.data;
                if (d) {
                  const present = d.present || 0;
                  const late = d.halfDay || 0;
                  const absent = d.absent || 0;
                  setAttendanceGraphData({
                    present,
                    late,
                    absent,
                    total: present + late + absent,
                  });
                }
              })
              .catch(() => {}),
          );
        }

        if (canViewLeaveGraph) {
          graphTasks.push(
            getLeaveStats({
              month: selectedMonth,
              year: selectedYear,
            })
              .then(res => {
                if (!isMountedRef.current) return;
                const d = res?.data?.stats;
                if (d) {
                  setLeaveGraphData({
                    pending: d.pending || 0,
                    approved: d.approved || 0,
                    rejected: d.rejected || 0,
                    currentlyOnLeave: d.currentlyOnLeave || 0,
                    total: d.total || 0,
                  });
                }
              })
              .catch(() => {}),
          );
        }

        if (isAdmin) {
          const [overviewRes] = await Promise.all([
            getHospitalOverview({ month: selectedMonth, year: selectedYear }),
            Promise.allSettled(graphTasks),
          ]);
          if (!isMountedRef.current) {
            return;
          }
          setHospitalInfo(overviewRes?.data?.hospital ?? null);
          setHospitalStats(overviewRes?.data?.stats ?? DEFAULT_HOSPITAL_STATS);
          setHospitalQueues(overviewRes?.data?.queues ?? {});
          if (Array.isArray(overviewRes?.data?.workforceByPosition)) {
            setWorkforceGraphData(overviewRes.data.workforceByPosition);
          }
          hasLoadedRef.current = true;
          return;
        }

        const [todayRes, statsRes, rosterRes, leavesRes, regRes] =
          await Promise.allSettled([
            canViewTodayAttendance
              ? getTodayAttendance(todayDateKey)
              : Promise.resolve(null),
            canViewMonthlyAttendance
              ? getAttendanceStats({ month: selectedMonth, year: selectedYear })
              : Promise.resolve(null),
            canViewMyRoster ? getMyRoster('current') : Promise.resolve(null),
            canViewMyLeaves
              ? getMyLeaves({
                  month: selectedMonth,
                  year: selectedYear,
                  limit: 100,
                })
              : Promise.resolve(null),
            canViewTodayAttendance
              ? getMyRegularizations({
                  month: selectedMonth,
                  year: selectedYear,
                })
              : Promise.resolve(null),
            ...graphTasks,
          ]);

        if (!isMountedRef.current) {
          return;
        }

        if (todayRes.status === 'fulfilled' && todayRes.value) {
          setTodayAttendance(todayRes.value.data ?? null);
        }
        if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
          setMonthlyAttendance(statsRes.value.data);
        }
        if (rosterRes.status === 'fulfilled' && rosterRes.value) {
          const duties = rosterRes.value.data;
          setRosterDuties(Array.isArray(duties) ? duties : []);
        }
        if (leavesRes.status === 'fulfilled' && leavesRes.value?.data) {
          const list =
            leavesRes.value.data.leaves ?? leavesRes.value.data.data ?? [];
          setMyLeaves(Array.isArray(list) ? list : []);
        }
        if (regRes.status === 'fulfilled' && regRes.value) {
          const regs = regRes.value.data;
          setMyRegularizations(Array.isArray(regs) ? regs : []);
        }
        hasLoadedRef.current = true;
      } catch (error) {
        if (isMountedRef.current) {
          setLoadError(normalizeApiError(error).message);
        }
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [
      canViewAttendanceGraph,
      canViewLeaveGraph,
      canViewMonthlyAttendance,
      canViewMyLeaves,
      canViewMyRoster,
      canViewTodayAttendance,
      canViewWorkforceGraph,
      selectedMonth,
      selectedYear,
      hasAnyEmployeeCard,
      isAdmin,
      isEmployee,
      isSuperAdmin,
      todayDateKey,
    ],
  );

  const refetchOverviewData = React.useCallback(() => {
    fetchOverviewData(false);
  }, [fetchOverviewData]);

  useFocusRefetch(refetchOverviewData);

  const handleAttendanceAction = React.useCallback(
    async (action: 'in' | 'out', payload?: { notes?: string }) => {
      if (isActionLoading) {
        return;
      }
      setActionFeedback(null);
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
          setActionFeedback({ type: 'success', message });
        }
        await fetchOverviewData(false);
      } catch (error) {
        if (!isMountedRef.current) {
          return;
        }
        const normalized = normalizeApiError(error);
        setActionFeedback({ type: 'error', message: normalized.message });
        if (normalized.statusCode === 400 || normalized.statusCode === 409) {
          await fetchOverviewData(false);
        }
      } finally {
        if (isMountedRef.current) {
          setIsActionLoading(false);
        }
      }
    },
    [fetchOverviewData, isActionLoading],
  );

  const handleCheckIn = React.useCallback(
    (payload?: { notes?: string }) => handleAttendanceAction('in', payload),
    [handleAttendanceAction],
  );
  const handleCheckOut = React.useCallback(
    (payload?: { notes?: string }) => handleAttendanceAction('out', payload),
    [handleAttendanceAction],
  );

  const displayName = user?.name?.trim() || 'User';
  const resolvedHospitalName = hospitalInfo?.name || user?.hospitalName;
  const subtitleText = isSuperAdmin
    ? 'Platform Administration · Hospitals & Tenants Overview'
    : resolvedHospitalName
      ? `${resolvedHospitalName}${user?.positionName ? ` • ${user.positionName}` : ''}`
      : getRoleDisplayName(user?.role);

  return (
    <AppContainer
      backgroundColor="background"
      contentContainerStyle={styles.scrollContent}
      edges={['left', 'right', 'bottom']}
      paddingHorizontal="lg"
      refreshControl={
        canPullRefresh ? (
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={() => fetchOverviewData(true)}
            refreshing={isRefreshing}
            tintColor={colors.primary}
          />
        ) : undefined
      }
      scrollable
      showsVerticalScrollIndicator={false}
      testID="overview-screen"
    >
      <View style={styles.content}>
        <WelcomeCard
          date={nowDate}
          displayName={displayName}
          subtitleText={subtitleText}
        />

        {isSuperAdmin ? (
          <SuperAdminOverviewView
            error={loadError}
            hospitals={superAdminHospitals}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            onNavigate={handleNavigate}
            onRetry={() => fetchOverviewData(false)}
          />
        ) : isAdmin ? (
          <AdminOverviewView
            attendanceGraphData={attendanceGraphData}
            canViewAttendance={canViewWorkforceAttendance}
            canViewAttendanceGraph={canViewAttendanceGraph}
            canViewLeaveGraph={canViewLeaveGraph}
            canViewLeaves={canViewWorkforceLeaves}
            canViewRoster={canViewRosterModule}
            canViewWorkforceGraph={canViewWorkforceGraph}
            error={loadError}
            isCurrentMonth={isCurrentMonth}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
            leaveGraphData={leaveGraphData}
            monthLabel={monthLabel}
            onChangeMonth={setSelectedMonth}
            onChangeYear={setSelectedYear}
            onNavigate={handleNavigate}
            onResetCurrentMonth={handleResetCurrentMonth}
            onRetry={() => fetchOverviewData(false)}
            queues={hospitalQueues}
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
            stats={hospitalStats}
            workforceGraphData={workforceGraphData}
          />
        ) : (
          <EmployeeOverviewView
            actionFeedback={actionFeedback}
            attendanceGraphData={attendanceGraphData}
            canViewAttendanceGraph={canViewAttendanceGraph}
            canViewLeaveGraph={canViewLeaveGraph}
            canViewMonthlyAttendance={canViewMonthlyAttendance}
            canViewMyLeaves={canViewMyLeaves}
            canViewMyRoster={canViewMyRoster}
            canViewTodayAttendance={canViewTodayAttendance}
            canViewWorkforceGraph={canViewWorkforceGraph}
            currentMonth={selectedMonth}
            currentYear={selectedYear}
            isActionLoading={isActionLoading}
            isCurrentMonth={isCurrentMonth}
            leaveGraphData={leaveGraphData}
            monthLabel={monthLabel}
            monthlyAttendance={monthlyAttendance}
            myLeaves={myLeaves}
            myRegularizations={myRegularizations}
            onChangeMonth={setSelectedMonth}
            onChangeYear={setSelectedYear}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
            onNavigate={handleNavigate}
            onResetCurrentMonth={handleResetCurrentMonth}
            rosterDuties={rosterDuties}
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
            todayAttendance={todayAttendance}
            todayDateKey={todayDateKey}
            workforceGraphData={workforceGraphData}
          />
        )}
      </View>
    </AppContainer>
  );
}

export default OverviewScreen;
