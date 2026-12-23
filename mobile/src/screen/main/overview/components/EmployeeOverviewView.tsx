import React from 'react';
import { View } from 'react-native';
import {
  CalendarDays,
  CalendarRange,
  CircleUserRound,
  Clock,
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
import type { AttendanceOverviewData } from './AttendanceOverviewCard';
import type { LeaveOverviewData } from './LeaveOverviewCard';
import { OperationalGraphsSection } from './OperationalGraphsSection';
import type { WorkforcePositionCount } from './WorkforceOverviewCard';
import styles from '../styles';

export interface EmployeeOverviewViewProps {
  todayAttendance: AttendanceRecord | null;
  rosterDuties: readonly MyRosterAssignment[];
  monthlyAttendance: AttendanceStatsData;
  myLeaves: readonly LeaveRecord[];
  myRegularizations?: readonly RegularizationRecord[];
  monthLabel: string;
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
  monthLabel,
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

      <View style={styles.kpiGrid}>
        {canViewMyLeaves ? (
          <View style={styles.kpiItem}>
            <AppStatCard
              accentColor={colors.warning}
              icon={CalendarDays}
              label="My Leaves"
              onPress={() => onNavigate(routes.main.leave)}
              subtitle={
                pendingLeavesCount > 0
                  ? `${pendingLeavesCount} pending · Apply Leave →`
                  : 'Apply Leave →'
              }
              testID="overview-quick-leaves"
              value={myLeaves.length}
              variant="compact"
            />
          </View>
        ) : null}

        {canViewTodayAttendance ? (
          <>
            <View style={styles.kpiItem}>
              <AppStatCard
                accentColor={colors.info}
                icon={Clock}
                label="Attendance History"
                onPress={() => onNavigate(routes.main.attendance)}
                subtitle="Logs & regularizations →"
                testID="overview-quick-attendance"
                value={monthlyAttendance.workingDays || 0}
                variant="compact"
              />
            </View>

            <View style={styles.kpiItem}>
              <AppStatCard
                accentColor={
                  pendingRegsCount > 0 ? colors.warning : colors.primary
                }
                icon={Fingerprint}
                label="Regularization"
                onPress={() => onNavigate(routes.main.attendance)}
                subtitle={
                  pendingRegsCount > 0
                    ? 'Pending manager action'
                    : 'No pending requests'
                }
                testID="overview-quick-regularizations"
                value={pendingRegsCount}
                variant="compact"
              />
            </View>
          </>
        ) : null}

        {canViewMyRoster ? (
          <View style={styles.kpiItem}>
            <AppStatCard
              accentColor={colors.primary}
              icon={CalendarRange}
              label="My Roster"
              onPress={() => onNavigate(routes.main.roster)}
              subtitle="View schedule →"
              testID="overview-quick-roster"
              value={rosterDuties.length}
              variant="compact"
            />
          </View>
        ) : null}

        <View style={styles.kpiItem}>
          <AppStatCard
            accentColor={colors.primaryDark}
            icon={CircleUserRound}
            label="My Profile"
            onPress={() => onNavigate(routes.main.profile)}
            subtitle="Account & password →"
            testID="overview-quick-profile"
            value="Account"
            variant="compact"
          />
        </View>
      </View>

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
