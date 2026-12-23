import React from 'react';
import { View } from 'react-native';
import {
  CalendarDays,
  CalendarRange,
  Fingerprint,
} from 'lucide-react-native';
import { AppStatCard } from '../../../../components/common';
import {
  MonthlyAttendanceCard,
  MonthlyLeaveCard,
  RosterDutyCard,
  TodayAttendanceCard,
} from '../../../../components/features';
import { routes, type MainDrawerRouteName } from '../../../../navigation/routes';
import type {
  AttendanceRecord,
  AttendanceStatsData,
  LeaveRecord,
  MyRosterAssignment,
  RegularizationRecord,
} from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatCalendarDisplayDate, formatDisplayDate } from '../../../../utils';
import type { AttendanceOverviewData } from './AttendanceOverviewCard';
import type { LeaveOverviewData } from './LeaveOverviewCard';
import { MonthYearFilterBar } from './MonthYearFilterBar';
import { OperationalGraphsSection } from './OperationalGraphsSection';
import { QueueListCard, type QueueListRow } from './QueueListCard';
import type { WorkforcePositionCount } from './WorkforceOverviewCard';
import styles from '../styles';

export interface EmployeeOverviewViewProps {
  todayAttendance: AttendanceRecord | null;
  rosterDuties: readonly MyRosterAssignment[];
  monthlyAttendance: AttendanceStatsData;
  myLeaves: readonly LeaveRecord[];
  myRegularizations?: readonly RegularizationRecord[];
  selectedMonth: number;
  selectedYear: number;
  monthLabel: string;
  isCurrentMonth: boolean;
  onChangeMonth: (nextMonth: number) => void;
  onChangeYear: (nextYear: number) => void;
  onResetCurrentMonth: () => void;
  currentMonth: number;
  currentYear: number;
  todayDateKey: string;
  isActionLoading: boolean;
  actionFeedback: { type: 'success' | 'error'; message: string } | null;
  onCheckIn: () => void;
  onCheckOut: () => void;
  onNavigate: (routeName: MainDrawerRouteName) => void;
  canViewTodayAttendance: boolean;
  canViewMonthlyAttendance: boolean;
  canViewMyRoster: boolean;
  canViewMyLeaves: boolean;
  canViewWorkforceGraph: boolean;
  canViewAttendanceGraph: boolean;
  canViewLeaveGraph: boolean;
  workforceGraphData: readonly WorkforcePositionCount[];
  attendanceGraphData: AttendanceOverviewData | null;
  leaveGraphData: LeaveOverviewData | null;
}

export function EmployeeOverviewView({
  todayAttendance,
  rosterDuties,
  monthlyAttendance,
  myLeaves,
  myRegularizations = [],
  selectedMonth,
  selectedYear,
  monthLabel,
  isCurrentMonth,
  onChangeMonth,
  onChangeYear,
  onResetCurrentMonth,
  currentMonth,
  currentYear,
  todayDateKey,
  isActionLoading,
  actionFeedback,
  onCheckIn,
  onCheckOut,
  onNavigate,
  canViewTodayAttendance,
  canViewMonthlyAttendance,
  canViewMyRoster,
  canViewMyLeaves,
  canViewWorkforceGraph,
  canViewAttendanceGraph,
  canViewLeaveGraph,
  workforceGraphData,
  attendanceGraphData,
  leaveGraphData,
}: EmployeeOverviewViewProps) {
  const pendingLeavesCount = React.useMemo(
    () =>
      myLeaves.filter(l => String(l.status || '').toUpperCase() === 'PENDING')
        .length,
    [myLeaves],
  );

  const pendingRegsCount = React.useMemo(
    () =>
      myRegularizations.filter(
        r => String(r.status || '').toUpperCase() === 'PENDING',
      ).length,
    [myRegularizations],
  );

  const leaveRequestItems = React.useMemo<QueueListRow[]>(
    () =>
      myLeaves.slice(0, 5).map((lv, idx) => {
        const typeLabelMap: Record<string, string> = {
          CASUAL: 'Casual Leave',
          SICK: 'Sick Leave',
          ANNUAL: 'Annual Leave',
          EMERGENCY: 'Emergency Leave',
          UNPAID: 'Unpaid Leave',
        };
        const label =
          typeLabelMap[String(lv.leaveType ?? '').toUpperCase()] ||
          lv.leaveType ||
          'Leave';
        return {
          id: lv._id ?? lv.id ?? `lv-${idx}`,
          primary: `${label} (${lv.totalDays ?? 1}d)`,
          secondary: `${formatCalendarDisplayDate(lv.startDate)} – ${formatCalendarDisplayDate(lv.endDate)}${lv.reason ? ` · ${lv.reason}` : ''}`,
          status: lv.status || 'PENDING',
        };
      }),
    [myLeaves],
  );

  const regularizationItems = React.useMemo<QueueListRow[]>(
    () =>
      myRegularizations.slice(0, 5).map((reg, idx) => ({
        id: reg._id ?? reg.id ?? `reg-${idx}`,
        primary: `${formatDisplayDate(reg.dateStr || reg.date)} · ${reg.requestedStatus || 'PRESENT'}`,
        secondary: reg.reason || 'Attendance regularization',
        status: reg.status || 'PENDING',
      })),
    [myRegularizations],
  );

  return (
    <>
      {canViewTodayAttendance ? (
        <TodayAttendanceCard
          actionFeedback={actionFeedback}
          attendance={todayAttendance}
          isActionLoading={isActionLoading}
          onCheckIn={onCheckIn}
          onCheckOut={onCheckOut}
        />
      ) : null}

      {canViewMyRoster ? (
        <RosterDutyCard duties={rosterDuties} todayDateKey={todayDateKey} />
      ) : null}

      {canViewTodayAttendance || canViewMonthlyAttendance || canViewMyLeaves ? (
        <MonthYearFilterBar
          isCurrentMonth={isCurrentMonth}
          monthLabel={monthLabel}
          onChangeMonth={onChangeMonth}
          onChangeYear={onChangeYear}
          onResetCurrentMonth={onResetCurrentMonth}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
        />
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

      {canViewMyLeaves || canViewTodayAttendance || canViewMyRoster ? (
        <View style={styles.kpiGrid}>
          {canViewMyLeaves ? (
            <View style={styles.kpiItem}>
              <AppStatCard
                accentColor={colors.warning}
                icon={CalendarDays}
                label={`Leaves (${monthLabel})`}
                onPress={() => onNavigate(routes.main.leave)}
                subtitle={
                  pendingLeavesCount > 0
                    ? `${pendingLeavesCount} pending · Open →`
                    : 'Apply / View Leaves →'
                }
                testID="overview-quick-leaves"
                value={myLeaves.length}
                variant="compact"
              />
            </View>
          ) : null}

          {canViewTodayAttendance ? (
            <View style={styles.kpiItem}>
              <AppStatCard
                accentColor={
                  pendingRegsCount > 0 ? colors.warning : colors.primary
                }
                icon={Fingerprint}
                label={`Regularizations (${monthLabel})`}
                onPress={() => onNavigate(routes.main.attendance)}
                subtitle={
                  pendingRegsCount > 0
                    ? `${pendingRegsCount} awaiting review`
                    : 'Open Attendance →'
                }
                testID="overview-quick-regularizations"
                value={myRegularizations.length}
                variant="compact"
              />
            </View>
          ) : null}

          {canViewMyRoster ? (
            <View style={styles.kpiItem}>
              <AppStatCard
                accentColor={colors.primary}
                icon={CalendarRange}
                label="My Shifts"
                onPress={() => onNavigate(routes.main.roster)}
                subtitle="Full schedule →"
                testID="overview-quick-roster"
                value={rosterDuties.length}
                variant="compact"
              />
            </View>
          ) : null}
        </View>
      ) : null}

      {canViewMyLeaves ? (
        <QueueListCard
          actionLabel="Leaves"
          count={pendingLeavesCount}
          emptyMessage={`No leave requests found in ${monthLabel}.`}
          items={leaveRequestItems}
          onAction={() => onNavigate(routes.main.leave)}
          subtitle="Recent leave applications and status"
          testID="overview-employee-leaves-list"
          title={`My Leave Requests (${monthLabel})`}
        />
      ) : null}

      {canViewTodayAttendance ? (
        <QueueListCard
          actionLabel="Attendance"
          count={pendingRegsCount}
          emptyMessage={`No regularization requests in ${monthLabel}.`}
          items={regularizationItems}
          onAction={() => onNavigate(routes.main.attendance)}
          subtitle="Attendance correction requests and status"
          testID="overview-employee-reg-list"
          title={`My Regularizations (${monthLabel})`}
        />
      ) : null}

      <OperationalGraphsSection
        attendanceData={attendanceGraphData}
        canViewAttendance={canViewAttendanceGraph}
        canViewLeave={canViewLeaveGraph}
        canViewWorkforce={canViewWorkforceGraph}
        leaveData={leaveGraphData}
        periodLabel={monthLabel}
        workforceData={workforceGraphData}
      />
    </>
  );
}

export default EmployeeOverviewView;
