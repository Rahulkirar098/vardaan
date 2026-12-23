import React from 'react';
import { View } from 'react-native';
import {
  BadgeCheck,
  Briefcase,
  CalendarDays,
  CalendarRange,
  Clock,
  Plus,
  Users,
} from 'lucide-react-native';
import {
  AppButton,
  AppErrorState,
  AppIcon,
  AppSkeleton,
  AppStatCard,
} from '../../../../components/common';
import { routes, type MainDrawerRouteName } from '../../../../navigation/routes';
import type { HospitalOverviewStats } from '../../../../services/api';
import { colors } from '../../../../theme';
import type { AttendanceOverviewData } from './AttendanceOverviewCard';
import type { LeaveOverviewData } from './LeaveOverviewCard';
import { OperationalGraphsSection } from './OperationalGraphsSection';
import { OverviewSectionCard } from './OverviewSectionCard';
import type { WorkforcePositionCount } from './WorkforceOverviewCard';
import styles from '../styles';

export interface AdminOverviewViewProps {
  stats: HospitalOverviewStats;
  monthLabel: string;
  isCurrentMonth: boolean;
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
  monthLabel,
  isCurrentMonth,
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
  const totalWorkforce =
    stats.totalEmployees ?? stats.activeEmployees ?? stats.hrCount ?? 0;
  const activeStaff = stats.activeEmployees ?? stats.totalEmployees ?? 0;
  const todayAttendance = stats.todayAttendance ?? 0;
  const todayRosterAssigned = stats.todayRosterAssigned ?? 0;
  const monthlyAttendance = stats.monthlyAttendance ?? todayAttendance;
  const monthlyPendingLeaves =
    stats.monthlyPendingLeaves ?? stats.pendingLeaves ?? 0;
  const monthlyRosterAssigned =
    stats.monthlyRosterAssigned ?? todayRosterAssigned;
  const monthlyPendingRegs =
    stats.monthlyPendingRegularizations ?? stats.pendingRegularizations ?? 0;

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

      <View style={styles.kpiGrid}>
        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={colors.primary}
            icon={Users}
            label="Total Workforce"
            subtitle="All employees"
            testID="overview-kpi-total-workforce"
            value={totalWorkforce}
            variant="compact"
          />
        </View>

        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={colors.success}
            icon={BadgeCheck}
            label="Active Staff"
            subtitle="Currently employed"
            testID="overview-kpi-active-staff"
            value={activeStaff}
            variant="compact"
          />
        </View>

        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={colors.info}
            icon={Clock}
            label={`Attendance (${monthLabel})`}
            onPress={() => onNavigate(routes.main.attendance)}
            subtitle={
              isCurrentMonth
                ? `Today: ${todayAttendance} · View log →`
                : 'View attendance log →'
            }
            testID="overview-kpi-today-attendance"
            value={monthlyAttendance}
            variant="compact"
          />
        </View>

        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={
              monthlyPendingLeaves > 0 ? colors.warning : colors.primary
            }
            icon={CalendarDays}
            label={`Pending Leaves (${monthLabel})`}
            onPress={() => onNavigate(routes.main.leave)}
            subtitle="Review requests →"
            testID="overview-kpi-pending-leaves"
            trend={monthlyPendingLeaves > 0 ? 'Action Required' : 'Up to date'}
            trendDirection={monthlyPendingLeaves > 0 ? 'neutral' : 'up'}
            value={monthlyPendingLeaves}
            variant="compact"
          />
        </View>

        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={colors.info}
            icon={CalendarRange}
            label={`Scheduled (${monthLabel})`}
            onPress={() => onNavigate(routes.main.roster)}
            subtitle={
              isCurrentMonth
                ? `Today: ${todayRosterAssigned} · Manage →`
                : 'Manage roster →'
            }
            testID="overview-kpi-scheduled-today"
            value={monthlyRosterAssigned}
            variant="compact"
          />
        </View>

        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={
              monthlyPendingRegs > 0 ? colors.warning : colors.primary
            }
            icon={Clock}
            label={`Regularizations (${monthLabel})`}
            onPress={() => onNavigate(routes.main.attendance)}
            subtitle="Pending requests"
            testID="overview-kpi-regularizations"
            trend={monthlyPendingRegs > 0 ? 'Action Required' : 'None'}
            trendDirection="neutral"
            value={monthlyPendingRegs}
            variant="compact"
          />
        </View>
      </View>

      <OperationalGraphsSection
        attendanceData={attendanceGraphData}
        canViewAttendance={canViewAttendanceGraph}
        canViewLeave={canViewLeaveGraph}
        canViewWorkforce={canViewWorkforceGraph}
        leaveData={
          leaveGraphData ?? {
            pending: monthlyPendingLeaves,
            approved: 0,
            rejected: 0,
            total: monthlyPendingLeaves,
          }
        }
        periodLabel={monthLabel}
        workforceData={workforceGraphData}
      />

      {canViewAttendance ? (
        <OverviewSectionCard
          actionLabel="Open Attendance Log"
          icon={Clock}
          onAction={() => onNavigate(routes.main.attendance)}
          subtitle="Track attendance records and check-in or check-out times."
          testID="overview-section-attendance"
          title={`Attendance · ${monthLabel}`}
          value={monthlyAttendance}
          valueLabel={
            isCurrentMonth
              ? `Records this month (${todayAttendance} today)`
              : `Attendance records in ${monthLabel}`
          }
        />
      ) : null}

      {canViewLeaves ? (
        <OverviewSectionCard
          actionLabel="Review Leave Requests"
          icon={CalendarDays}
          onAction={() => onNavigate(routes.main.leave)}
          subtitle="Review and approve staff leave requests."
          testID="overview-section-leaves"
          title={`Leave Management · ${monthLabel}`}
          value={monthlyPendingLeaves}
          valueLabel={
            monthlyPendingLeaves === 1
              ? '1 request needs review'
              : `${monthlyPendingLeaves} requests need review`
          }
        />
      ) : null}

      {canViewRoster ? (
        <OverviewSectionCard
          actionLabel="Manage Work Roster"
          icon={CalendarRange}
          onAction={() => onNavigate(routes.main.roster)}
          subtitle="Manage shift templates, published schedules, and duty assignments."
          testID="overview-section-roster"
          title={`Roster & Duty Planning · ${monthLabel}`}
          value={monthlyRosterAssigned}
          valueLabel={
            isCurrentMonth
              ? `Shifts this month (${todayRosterAssigned} today)`
              : `Shifts scheduled in ${monthLabel}`
          }
        />
      ) : null}

      {canViewAttendance ? (
        <OverviewSectionCard
          actionLabel="Review Regularizations"
          icon={Clock}
          onAction={() => onNavigate(routes.main.attendance)}
          subtitle="Approve or decline attendance correction requests."
          testID="overview-section-regularizations"
          title={`Attendance Regularization · ${monthLabel}`}
          value={monthlyPendingRegs}
          valueLabel="Pending regularization requests"
        />
      ) : null}
    </View>
  );
}

export default AdminOverviewView;
