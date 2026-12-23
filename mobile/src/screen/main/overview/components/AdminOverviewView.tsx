import React from 'react';
import { View } from 'react-native';
import {
  BadgeCheck,
  Briefcase,
  CalendarRange,
  Clock,
  ListChecks,
  Plus,
  UserX,
} from 'lucide-react-native';
import {
  AppButton,
  AppErrorState,
  AppIcon,
  AppSkeleton,
  AppStatCard,
  AppText,
} from '../../../../components/common';
import { routes, type MainDrawerRouteName } from '../../../../navigation/routes';
import type {
  HospitalOverviewQueues,
  HospitalOverviewStats,
} from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatCalendarDisplayDate, formatDisplayDate, formatTime12h } from '../../../../utils';
import type { AttendanceOverviewData } from './AttendanceOverviewCard';
import type { LeaveOverviewData } from './LeaveOverviewCard';
import { MonthYearFilterBar } from './MonthYearFilterBar';
import { OperationalGraphsSection } from './OperationalGraphsSection';
import { QueueListCard, type QueueListRow } from './QueueListCard';
import type { WorkforcePositionCount } from './WorkforceOverviewCard';
import styles from '../styles';

function formatEmpName(emp: unknown): string {
  if (!emp || typeof emp !== 'object') return 'Staff Member';
  const e = emp as { firstName?: string; lastName?: string; email?: string };
  return (
    `${e.firstName ?? ''} ${e.lastName ?? ''}`.trim() ||
    e.email ||
    'Staff Member'
  );
}

export interface AdminOverviewViewProps {
  stats: HospitalOverviewStats;
  queues?: HospitalOverviewQueues;
  selectedMonth: number;
  selectedYear: number;
  monthLabel: string;
  isCurrentMonth: boolean;
  onChangeMonth: (nextMonth: number) => void;
  onChangeYear: (nextYear: number) => void;
  onResetCurrentMonth: () => void;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  onRetry: () => void;
  onNavigate: (routeName: MainDrawerRouteName) => void;
  canViewAttendance: boolean;
  canViewLeaves: boolean;
  canViewRoster: boolean;
  canViewWorkforceGraph: boolean;
  canViewAttendanceGraph: boolean;
  canViewLeaveGraph: boolean;
  workforceGraphData: readonly WorkforcePositionCount[];
  attendanceGraphData: AttendanceOverviewData | null;
  leaveGraphData: LeaveOverviewData | null;
}

export function AdminOverviewView({
  stats,
  queues = {},
  selectedMonth,
  selectedYear,
  monthLabel,
  isCurrentMonth,
  onChangeMonth,
  onChangeYear,
  onResetCurrentMonth,
  isLoading,
  isRefreshing,
  error,
  onRetry,
  onNavigate,
  canViewAttendance,
  canViewLeaves,
  canViewRoster,
  canViewWorkforceGraph,
  canViewAttendanceGraph,
  canViewLeaveGraph,
  workforceGraphData,
  attendanceGraphData,
  leaveGraphData,
}: AdminOverviewViewProps) {
  const activeStaff = stats.activeEmployees ?? 0;
  const totalWorkforce = stats.totalEmployees ?? activeStaff;
  const todayAttendance = stats.todayAttendance ?? 0;
  const onLeaveTodayCount = stats.onLeaveTodayCount ?? 0;
  const pendingLeaves = stats.pendingLeaves ?? 0;
  const pendingRegs = stats.pendingRegularizations ?? 0;
  const needsActionTotal = pendingLeaves + pendingRegs;

  const pendingLeaveItems: QueueListRow[] = (
    queues.pendingLeaveRequests ?? []
  ).map((lv, idx) => {
    const name = formatEmpName(lv.employeeId);
    return {
      id: lv._id ?? `lv-${idx}`,
      avatarName: name,
      primary: name,
      secondary: `${formatCalendarDisplayDate(lv.startDate)} – ${formatCalendarDisplayDate(lv.endDate)} · ${lv.totalDays ?? 1}d`,
      tag: lv.leaveType || 'LEAVE',
      status: lv.status || 'PENDING',
    };
  });

  const pendingRegItems: QueueListRow[] = (
    queues.pendingRegularizationRequests ?? []
  ).map((reg, idx) => {
    const name = formatEmpName(reg.employeeId);
    return {
      id: reg._id ?? `reg-${idx}`,
      avatarName: name,
      primary: name,
      secondary: `${formatDisplayDate(reg.dateStr || reg.date)}${reg.reason ? ` · ${reg.reason}` : ''}`,
      tag: reg.requestedStatus || 'PRESENT',
      status: reg.status || 'PENDING',
    };
  });

  const onLeaveTodayItems: QueueListRow[] = (queues.onLeaveToday ?? []).map(
    (lv, idx) => {
      const name = formatEmpName(lv.employeeId);
      const pos =
        typeof lv.employeeId === 'object' && lv.employeeId?.positionId?.name
          ? lv.employeeId.positionId.name
          : 'Staff';
      return {
        id: lv._id ?? `onlv-${idx}`,
        avatarName: name,
        primary: name,
        secondary: `${pos} · Until ${formatCalendarDisplayDate(lv.endDate)}`,
        tag: lv.leaveType || 'LEAVE',
      };
    },
  );

  const todayShiftItems: QueueListRow[] = (queues.todayRosterShifts ?? []).map(
    (shift, idx) => {
      const name = formatEmpName(shift.employeeId);
      return {
        id: shift._id ?? `sh-${idx}`,
        avatarName: name,
        primary: name,
        secondary: `${shift.dutyArea || 'Duty Area'} · ${formatTime12h(shift.startTime)} – ${formatTime12h(shift.endTime)}`,
        tag: shift.shiftTitle || 'SHIFT',
      };
    },
  );

  if (isLoading) {
    return (
      <View style={styles.skeletonStack} testID="overview-admin-skeleton">
        <View style={styles.kpiGrid}>
          {[0, 1, 2, 3].map(idx => (
            <View key={idx} style={styles.kpiItem}>
              <AppSkeleton borderRadius="lg" height={108} />
            </View>
          ))}
        </View>
        <AppSkeleton borderRadius="xl" height={180} />
        <AppSkeleton borderRadius="xl" height={160} />
      </View>
    );
  }

  return (
    <View style={styles.sectionBody} testID="overview-admin-view">
      {error ? (
        <AppErrorState
          message={error}
          onRetry={onRetry}
          retrying={isRefreshing}
          testID="overview-admin-error"
          title="Unable to load hospital overview"
        />
      ) : null}

      <View style={styles.quickActionsRow}>
        <AppButton
          leftIcon={<AppIcon color={colors.primary} icon={Plus} size="sm" />}
          onPress={() => onNavigate(routes.main.employees)}
          size="small"
          style={styles.quickActionButton}
          testID="overview-action-employees"
          title="Add Employee"
          variant="secondary"
        />
        <AppButton
          leftIcon={
            <AppIcon color={colors.primary} icon={Briefcase} size="sm" />
          }
          onPress={() => onNavigate(routes.main.positions)}
          size="small"
          style={styles.quickActionButton}
          testID="overview-action-positions"
          title="Positions"
          variant="secondary"
        />
        <AppButton
          leftIcon={
            <AppIcon color={colors.white} icon={CalendarRange} size="sm" />
          }
          onPress={() => onNavigate(routes.main.roster)}
          size="small"
          style={styles.quickActionButton}
          testID="overview-action-roster"
          title="Create Roster"
          variant="primary"
        />
      </View>

      <AppText
        color="textSecondary"
        style={styles.sectionLabel}
        variant="caption"
        weight="bold"
      >
        TODAY&apos;S HOSPITAL PULSE
      </AppText>

      <View style={styles.kpiGrid}>
        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={colors.success}
            icon={BadgeCheck}
            label="Active Staff"
            subtitle={`${totalWorkforce} total workforce`}
            testID="overview-kpi-active-staff"
            value={activeStaff}
            variant="compact"
          />
        </View>

        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={colors.info}
            icon={Clock}
            label="Checked In Today"
            onPress={() => onNavigate(routes.main.attendance)}
            subtitle={
              activeStaff > 0
                ? `of ${activeStaff} active · Log →`
                : 'View attendance →'
            }
            testID="overview-kpi-today-attendance"
            value={todayAttendance}
            variant="compact"
          />
        </View>

        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={onLeaveTodayCount > 0 ? colors.info : colors.primary}
            icon={UserX}
            label="On Leave Today"
            onPress={() => onNavigate(routes.main.leave)}
            subtitle="Who's On Leave →"
            testID="overview-kpi-on-leave-today"
            value={onLeaveTodayCount}
            variant="compact"
          />
        </View>

        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={
              needsActionTotal > 0 ? colors.warning : colors.primary
            }
            icon={ListChecks}
            label="Needs Action"
            onPress={() =>
              onNavigate(
                pendingLeaves >= pendingRegs
                  ? routes.main.leave
                  : routes.main.attendance,
              )
            }
            subtitle={`${pendingLeaves} leaves · ${pendingRegs} reg.`}
            testID="overview-kpi-needs-action"
            trend={needsActionTotal > 0 ? 'Action Required' : 'Clear'}
            trendDirection={needsActionTotal > 0 ? 'neutral' : 'up'}
            value={needsActionTotal}
            variant="compact"
          />
        </View>
      </View>

      <AppText
        color="textSecondary"
        style={styles.sectionLabel}
        variant="caption"
        weight="bold"
      >
        ACTIONABLE QUEUES &amp; TODAY&apos;S COVERAGE
      </AppText>

      {canViewLeaves ? (
        <QueueListCard
          actionLabel="Review"
          count={pendingLeaves}
          emptyMessage="All leave requests are reviewed."
          items={pendingLeaveItems}
          onAction={() => onNavigate(routes.main.leave)}
          subtitle="Pending staff leave approvals"
          testID="overview-queue-leaves"
          title="Pending Leave Approvals"
        />
      ) : null}

      {canViewAttendance ? (
        <QueueListCard
          actionLabel="Review"
          count={pendingRegs}
          emptyMessage="No pending regularization requests."
          items={pendingRegItems}
          onAction={() => onNavigate(routes.main.attendance)}
          subtitle="Time correction requests needing review"
          testID="overview-queue-regularizations"
          title="Pending Regularizations"
        />
      ) : null}

      {canViewLeaves ? (
        <QueueListCard
          actionLabel="Calendar"
          count={onLeaveTodayCount}
          emptyMessage="No staff members are on leave today."
          items={onLeaveTodayItems}
          onAction={() => onNavigate(routes.main.leave)}
          subtitle="Approved leaves active today"
          testID="overview-queue-on-leave-today"
          title="Who's On Leave Today"
        />
      ) : null}

      {canViewRoster ? (
        <QueueListCard
          actionLabel="Roster"
          count={stats.todayRosterAssigned ?? 0}
          emptyMessage="No roster shifts scheduled for today."
          items={todayShiftItems}
          onAction={() => onNavigate(routes.main.roster)}
          subtitle="Staff scheduled on today's published roster"
          testID="overview-queue-today-roster"
          title="Today's Roster Coverage"
        />
      ) : null}

      <MonthYearFilterBar
        isCurrentMonth={isCurrentMonth}
        monthLabel={monthLabel}
        onChangeMonth={onChangeMonth}
        onChangeYear={onChangeYear}
        onResetCurrentMonth={onResetCurrentMonth}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
      />

      <OperationalGraphsSection
        attendanceData={attendanceGraphData}
        canViewAttendance={canViewAttendanceGraph}
        canViewLeave={canViewLeaveGraph}
        canViewWorkforce={canViewWorkforceGraph}
        leaveData={
          leaveGraphData ?? {
            pending: stats.monthlyPendingLeaves ?? pendingLeaves,
            approved: 0,
            rejected: 0,
            total: stats.monthlyPendingLeaves ?? pendingLeaves,
          }
        }
        periodLabel={monthLabel}
        workforceData={workforceGraphData}
      />
    </View>
  );
}

export default AdminOverviewView;
