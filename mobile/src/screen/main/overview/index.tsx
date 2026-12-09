import React from 'react';
import { RefreshControl, View } from 'react-native';
import { AppContainer } from '../../../components/common';
import { useAppSelector } from '../../../redux';
import {
  checkIn,
  checkOut,
  getAttendanceStats,
  getMyLeaves,
  getMyRoster,
  getTodayAttendance,
  normalizeApiError,
  type AttendanceRecord,
  type AttendanceStatsData,
  type LeaveRecord,
  type MyRosterAssignment,
} from '../../../services/api';
import { colors } from '../../../theme';
import {
  canAccessRule,
  getLocalDateKey,
  getRoleDisplayName,
  MONTHS_LONG,
  PERMISSIONS,
  useFocusRefetch,
} from '../../../utils';
import {
  MonthlyAttendanceCard,
  MonthlyLeaveCard,
  RosterDutyCard,
  TodayAttendanceCard,
  WelcomeCard,
  WorkspaceSummaryCard,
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

function OverviewScreen() {
  const user = useAppSelector(state => state.auth.user);
  const isMountedRef = React.useRef(true);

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
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [isActionLoading, setIsActionLoading] = React.useState(false);
  const [actionFeedback, setActionFeedback] = React.useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const nowDate = new Date();
  const currentMonth = nowDate.getMonth() + 1;
  const currentYear = nowDate.getFullYear();
  const monthLabel = `${MONTHS_LONG[nowDate.getMonth()]} ${currentYear}`;
  const todayDateKey = getLocalDateKey(nowDate);

  const isEmployee = user?.role === 'employee';
  const isAdminOrSuperAdmin =
    user?.role === 'admin' || user?.role === 'super_admin';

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

  // Roster Assign Duty is only shown to employees with HRMS + roster permission.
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

  const hasAnyEmployeeCard =
    canViewTodayAttendance ||
    canViewMyRoster ||
    canViewMonthlyAttendance ||
    canViewMyLeaves;

  const fetchOverviewData = React.useCallback(
    async (refresh = false) => {
      if (!isEmployee || !hasAnyEmployeeCard) {
        return;
      }

      if (refresh && isMountedRef.current) {
        setIsRefreshing(true);
      }

      const [todayRes, statsRes, rosterRes, leavesRes] =
        await Promise.allSettled([
          canViewTodayAttendance
            ? getTodayAttendance(todayDateKey)
            : Promise.resolve(null),
          canViewMonthlyAttendance
            ? getAttendanceStats({ month: currentMonth, year: currentYear })
            : Promise.resolve(null),
          canViewMyRoster ? getMyRoster('current') : Promise.resolve(null),
          canViewMyLeaves ? getMyLeaves({ limit: 50 }) : Promise.resolve(null),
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

      setIsRefreshing(false);
    },
    [
      canViewMonthlyAttendance,
      canViewMyLeaves,
      canViewMyRoster,
      canViewTodayAttendance,
      currentMonth,
      currentYear,
      hasAnyEmployeeCard,
      isEmployee,
      todayDateKey,
    ],
  );

  const refetchOverviewData = React.useCallback(() => {
    fetchOverviewData(false);
  }, [fetchOverviewData]);

  useFocusRefetch(refetchOverviewData);

  const handleAttendanceAction = React.useCallback(
    async (action: 'in' | 'out') => {
      if (isActionLoading) {
        return;
      }
      setActionFeedback(null);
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
          setActionFeedback({ type: 'success', message });
        }
        await fetchOverviewData(false);
      } catch (error) {
        if (!isMountedRef.current) {
          return;
        }
        const normalized = normalizeApiError(error);
        setActionFeedback({ type: 'error', message: normalized.message });
      } finally {
        if (isMountedRef.current) {
          setIsActionLoading(false);
        }
      }
    },
    [fetchOverviewData, isActionLoading, todayDateKey],
  );

  const handleCheckIn = React.useCallback(
    () => handleAttendanceAction('in'),
    [handleAttendanceAction],
  );
  const handleCheckOut = React.useCallback(
    () => handleAttendanceAction('out'),
    [handleAttendanceAction],
  );

  const displayName = user?.name?.trim() || 'User';
  const subtitleText = user?.hospitalName
    ? `${user.hospitalName}${user.positionName ? ` • ${user.positionName}` : ''}`
    : getRoleDisplayName(user?.role);

  return (
    <AppContainer
      backgroundColor="background"
      contentContainerStyle={styles.scrollContent}
      edges={['left', 'right', 'bottom']}
      paddingHorizontal="lg"
      refreshControl={
        hasAnyEmployeeCard ? (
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

        {isAdminOrSuperAdmin ? (
          <WorkspaceSummaryCard
            hospitalName={user?.hospitalName}
            role={user?.role}
          />
        ) : null}

        {canViewTodayAttendance ? (
          <TodayAttendanceCard
            actionFeedback={actionFeedback}
            attendance={todayAttendance}
            isActionLoading={isActionLoading}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
          />
        ) : null}

        {canViewMyRoster ? (
          <RosterDutyCard duties={rosterDuties} todayDateKey={todayDateKey} />
        ) : null}

        {canViewMonthlyAttendance ? (
          <MonthlyAttendanceCard
            monthLabel={monthLabel}
            stats={monthlyAttendance}
          />
        ) : null}

        {canViewMyLeaves ? (
          <MonthlyLeaveCard
            currentMonth={currentMonth}
            currentYear={currentYear}
            leaves={myLeaves}
            monthLabel={monthLabel}
          />
        ) : null}
      </View>
    </AppContainer>
  );
}

export default OverviewScreen;
