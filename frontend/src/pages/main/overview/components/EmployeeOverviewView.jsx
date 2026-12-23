import { Box, Grid, Stack } from '@mui/material';
import {
  AccessTimeRounded,
  ArrowForwardRounded,
  BadgeRounded,
  CalendarMonthRounded,
  EventNoteRounded,
  FingerprintRounded,
  RefreshRounded,
  ScheduleRounded,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import {
  AppButton,
  AppText,
  ErrorState,
  GlassCard,
  KPICardWithAction,
  MainContentLoader,
  PageHeader,
} from '../../../../components/common';
import {
  FeatureCardHeader,
  FeatureStatTile,
  TodayAttendanceCard,
} from '../../../../components/features';
import { KPIGrid } from '../../../../layout';
import {
  formatDuration,
  formatTime12h as format12h,
} from '../../../../utils/date';
import { MonthYearFilterBar } from './MonthYearFilterBar';
import OperationalGraphsSection from './OperationalGraphsSection';
import { overviewStyles as sx } from '../styles';

const EmployeeOverviewView = ({
  greeting,
  userName,
  loading,
  refreshing,
  error,
  onRetry,
  onRefresh,
  selectedMonth,
  selectedYear,
  monthLabel,
  isCurrentMonth,
  onChangeMonth,
  onChangeYear,
  onResetCurrentMonth,
  canViewTodayAttendance,
  canViewMyRoster,
  canViewMyLeaves,
  canViewWorkforceGraph,
  canViewAttendanceGraph,
  canViewLeaveGraph,
  todayAttendanceState,
  monthlyAttendance = {
    present: 0,
    halfDay: 0,
    absent: 0,
    workingDays: 0,
    totalWorkingMinutes: 0,
    averageWorkingHoursPerDay: '0.0',
  },
  todayRosterDuty,
  myLeaves,
  pendingLeavesCount,
  pendingRegsCount,
  actionLoading,
  onCheckIn,
  onCheckOut,
  workforceGraphData,
  attendanceGraphData,
  leaveGraphData,
}) => {
  const navigate = useNavigate();

  const checkInVal = todayAttendanceState?.checkIn || todayAttendanceState?.checkInTime;
  const checkOutVal = todayAttendanceState?.checkOut || todayAttendanceState?.checkOutTime;
  const isCheckedOut =
    Boolean(checkInVal && checkOutVal) || todayAttendanceState?.status === 'CHECKED_OUT';
  const isCheckedIn = !isCheckedOut && Boolean(checkInVal);
  const isAbsent = !checkInVal && todayAttendanceState?.status === 'ABSENT';
  const hasAttendanceRecord = Boolean(todayAttendanceState);

  const attendanceSummaryValue = isCheckedOut
    ? 'Completed'
    : isCheckedIn
      ? 'Active'
      : isAbsent
        ? 'Absent'
        : hasAttendanceRecord
          ? 'Recorded'
          : 'None';

  const fallbackAttendanceGraph = (() => {
    const status = String(todayAttendanceState?.status || '').toUpperCase();
    const late = status === 'HALF_DAY' ? 1 : 0;
    const absent = status === 'ABSENT' ? 1 : 0;
    const present =
      status === 'PRESENT' ||
      status === 'CHECKED_OUT' ||
      (Boolean(checkInVal) && !late && !absent)
        ? 1
        : 0;
    return { present, late, absent, total: present + late + absent };
  })();

  const fallbackLeaveGraph = {
    pending: pendingLeavesCount,
    approved: myLeaves.filter((l) => (l.status || '').toUpperCase() === 'APPROVED').length,
    rejected: myLeaves.filter((l) => (l.status || '').toUpperCase() === 'REJECTED').length,
    total: myLeaves.length,
  };

  return (
    <>
      <PageHeader
        title={`${greeting}, ${userName}`}
        description="Here is your personal work and shift summary for today."
        actions={
          <AppButton
            variant="outlined"
            size="small"
            startIcon={<RefreshRounded />}
            onClick={onRefresh}
            loading={refreshing}
          >
            Refresh
          </AppButton>
        }
      />

      {error && <ErrorState message={error} onRetry={onRetry} />}

      {loading ? (
        <MainContentLoader />
      ) : (
        <>
          <Box sx={{ mb: 2.5 }}>
            <MonthYearFilterBar
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
              monthLabel={monthLabel}
              isCurrentMonth={isCurrentMonth}
              onChangeMonth={onChangeMonth}
              onChangeYear={onChangeYear}
              onResetCurrentMonth={onResetCurrentMonth}
            />
          </Box>

          {(canViewTodayAttendance || canViewMyRoster) && (
            <Grid container spacing={2.5}>
              {canViewTodayAttendance && (
                <Grid xs={12} md={canViewMyRoster ? 6 : 12}>
                  <TodayAttendanceCard
                    attendance={todayAttendanceState}
                    loading={loading}
                    submitting={actionLoading}
                    onCheckIn={onCheckIn}
                    onCheckOut={onCheckOut}
                    fullHeight
                  />
                </Grid>
              )}

              {canViewMyRoster && (
                <Grid xs={12} md={canViewTodayAttendance ? 6 : 12}>
                  <GlassCard sx={sx.rosterCard}>
                    <Stack spacing={2} sx={sx.cardStack}>
                      <Box>
                        <Stack direction="row" sx={sx.headerRow}>
                          <AppText sx={sx.rosterTitle}>Today&apos;s Roster Duty</AppText>
                          <ScheduleRounded sx={sx.rosterIcon} />
                        </Stack>

                        {todayRosterDuty ? (
                          <>
                            <AppText sx={sx.rosterDutyArea}>
                              {todayRosterDuty.dutyArea}
                            </AppText>
                            <AppText sx={sx.rosterShiftText}>
                              Shift: <strong>{todayRosterDuty.shiftTitle}</strong> (
                              {format12h(todayRosterDuty.startTime)} –{' '}
                              {format12h(todayRosterDuty.endTime)})
                            </AppText>
                            {todayRosterDuty.notes && (
                              <AppText sx={sx.rosterNotes}>
                                Notes: {todayRosterDuty.notes}
                              </AppText>
                            )}
                          </>
                        ) : (
                          <>
                            <AppText sx={sx.rosterEmptyTitle}>No Roster Assigned</AppText>
                            <AppText sx={sx.rosterEmptySubtitle}>
                              No roster assigned for today.
                            </AppText>
                          </>
                        )}
                      </Box>

                      <Box pt={1}>
                        <AppButton
                          variant="secondary"
                          size="small"
                          endIcon={<ArrowForwardRounded fontSize="small" />}
                          onClick={() => navigate('/roster')}
                        >
                          View My Roster
                        </AppButton>
                      </Box>
                    </Stack>
                  </GlassCard>
                </Grid>
              )}
            </Grid>
          )}

          {canViewTodayAttendance && (
            <GlassCard sx={{ p: 3, mb: 2.5 }}>
              <FeatureCardHeader
                icon={CalendarMonthRounded}
                title="Monthly Attendance"
                subtitle={monthLabel}
                rightContent={
                  <AppText variant="body2" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                    {`Total Hours: ${formatDuration(monthlyAttendance.totalWorkingMinutes)} • Avg / Day: ${monthlyAttendance.averageWorkingHoursPerDay || '0.0'}h`}
                  </AppText>
                }
              />
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(2, minmax(0, 1fr))',
                    sm: 'repeat(4, minmax(0, 1fr))',
                  },
                  gap: 2,
                  mt: 2,
                }}
              >
                <FeatureStatTile
                  label="Present"
                  value={monthlyAttendance.present || 0}
                />
                <FeatureStatTile
                  label="Half Day"
                  value={monthlyAttendance.halfDay || 0}
                />
                <FeatureStatTile
                  label="Absent"
                  value={monthlyAttendance.absent || 0}
                />
                <FeatureStatTile
                  label="Working Days"
                  value={monthlyAttendance.workingDays || 0}
                />
              </Box>
            </GlassCard>
          )}

          <KPIGrid>
            {canViewMyLeaves && (
              <KPICardWithAction
                title={`My Leaves (${monthLabel})`}
                value={myLeaves.length}
                description={
                  pendingLeavesCount
                    ? `${pendingLeavesCount} request pending approval`
                    : `No pending requests in ${monthLabel}`
                }
                icon={EventNoteRounded}
                actionLabel="Apply Leave →"
                onAction={() => navigate('/leaves')}
              />
            )}
            {canViewTodayAttendance && (
              <>
                <KPICardWithAction
                  title="Today's Status"
                  value={attendanceSummaryValue}
                  description={`Working days in ${monthLabel}: ${monthlyAttendance.workingDays || 0}`}
                  icon={AccessTimeRounded}
                  actionLabel="Attendance History →"
                  onAction={() => navigate('/attendance')}
                />
                <KPICardWithAction
                  title={`Regularizations (${monthLabel})`}
                  value={pendingRegsCount}
                  description={
                    pendingRegsCount
                      ? 'Pending manager action'
                      : `No pending requests in ${monthLabel}`
                  }
                  icon={FingerprintRounded}
                  actionLabel="Request Regularization →"
                  onAction={() => navigate('/attendance')}
                />
              </>
            )}
            <KPICardWithAction
              title="My Profile"
              value="Account"
              description="Personal details & credentials"
              icon={BadgeRounded}
              actionLabel="View Profile →"
              onAction={() => navigate('/profile')}
            />
          </KPIGrid>

          <OperationalGraphsSection
            canViewWorkforce={canViewWorkforceGraph}
            canViewAttendance={canViewAttendanceGraph}
            canViewLeave={canViewLeaveGraph}
            workforceData={workforceGraphData}
            attendanceData={attendanceGraphData || fallbackAttendanceGraph}
            leaveData={leaveGraphData || fallbackLeaveGraph}
            periodLabel={monthLabel}
          />
        </>
      )}
    </>
  );
};

export default EmployeeOverviewView;
