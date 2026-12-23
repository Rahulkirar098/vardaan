import { Box, Chip, Grid, Stack } from '@mui/material';
import {
  ArrowForwardRounded,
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
  formatCalendarDate,
  formatDate,
  formatDuration,
  formatTime12h as format12h,
  getTodayDateStr,
} from '../../../../utils/date';
import { MonthYearFilterBar } from './MonthYearFilterBar';
import OperationalGraphsSection from './OperationalGraphsSection';
import { QueueListCard } from './QueueListCard';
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
  upcomingDuties = [],
  myLeaves = [],
  myRegularizations = [],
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

  const todayStr = getTodayDateStr();
  const nextUpcomingDuty = !todayRosterDuty
    ? upcomingDuties.find((d) => {
        const key = d.date ? getTodayDateStr(d.date) : '';
        return key > todayStr;
      }) || null
    : null;
  const featuredDuty = todayRosterDuty || nextUpcomingDuty;

  const leaveRequestItems = myLeaves.slice(0, 5).map((lv) => ({
    id: lv._id,
    primary: `${lv.leaveType || 'Leave'} (${lv.totalDays || 1} day${lv.totalDays === 1 ? '' : 's'})`,
    secondary: `${formatCalendarDate(lv.startDate)} – ${formatCalendarDate(lv.endDate)}${lv.reason ? ` · ${lv.reason}` : ''}`,
    status: lv.status || 'pending',
  }));

  const regularizationItems = myRegularizations.slice(0, 5).map((reg) => ({
    id: reg._id,
    primary: `${formatDate(reg.dateStr || reg.date)} · ${reg.requestedStatus || 'PRESENT'}`,
    secondary: reg.reason || 'Attendance regularization',
    status: reg.status || 'PENDING',
  }));

  return (
    <>
      <PageHeader
        title={`${greeting}, ${userName}`}
        description="Your daily schedule, check-in status, and monthly summary."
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
        <Stack spacing={3}>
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
                          <Stack direction="row" spacing={1} alignItems="center">
                            <AppText sx={sx.rosterTitle}>
                              {todayRosterDuty ? "Today's Roster Duty" : 'Next Scheduled Duty'}
                            </AppText>
                            <Chip
                              label={todayRosterDuty ? 'Today' : nextUpcomingDuty ? 'Upcoming' : 'Clear'}
                              size="small"
                              color={todayRosterDuty ? 'success' : nextUpcomingDuty ? 'info' : 'default'}
                              sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
                            />
                          </Stack>
                          <ScheduleRounded sx={sx.rosterIcon} />
                        </Stack>

                        {featuredDuty ? (
                          <>
                            <AppText sx={sx.rosterDutyArea}>
                              {featuredDuty.dutyArea}
                            </AppText>
                            <AppText sx={sx.rosterShiftText}>
                              {nextUpcomingDuty ? `${formatDate(featuredDuty.date)} · ` : ''}
                              Shift: <strong>{featuredDuty.shiftTitle}</strong> (
                              {format12h(featuredDuty.startTime)} –{' '}
                              {format12h(featuredDuty.endTime)})
                            </AppText>
                            {featuredDuty.notes && (
                              <AppText sx={sx.rosterNotes}>
                                Notes: {featuredDuty.notes}
                              </AppText>
                            )}
                          </>
                        ) : (
                          <>
                            <AppText sx={sx.rosterEmptyTitle}>No Upcoming Shifts</AppText>
                            <AppText sx={sx.rosterEmptySubtitle}>
                              You have no shifts scheduled in the current published roster.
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
                          View My Roster ({upcomingDuties.length})
                        </AppButton>
                      </Box>
                    </Stack>
                  </GlassCard>
                </Grid>
              )}
            </Grid>
          )}

          <MonthYearFilterBar
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
            monthLabel={monthLabel}
            isCurrentMonth={isCurrentMonth}
            onChangeMonth={onChangeMonth}
            onChangeYear={onChangeYear}
            onResetCurrentMonth={onResetCurrentMonth}
          />

          {canViewTodayAttendance && (
            <GlassCard sx={{ p: 3 }}>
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

          {(canViewMyLeaves || canViewTodayAttendance || canViewMyRoster) && (
            <KPIGrid>
              {canViewMyLeaves && (
                <KPICardWithAction
                  title={`Leaves (${monthLabel})`}
                  value={myLeaves.length}
                  description={
                    pendingLeavesCount
                      ? `${pendingLeavesCount} pending approval`
                      : 'All requests resolved'
                  }
                  icon={EventNoteRounded}
                  actionLabel="Apply / View Leaves →"
                  onAction={() => navigate('/leaves')}
                />
              )}
              {canViewTodayAttendance && (
                <KPICardWithAction
                  title={`Regularizations (${monthLabel})`}
                  value={myRegularizations.length}
                  description={
                    pendingRegsCount
                      ? `${pendingRegsCount} awaiting review`
                      : 'No pending requests'
                  }
                  icon={FingerprintRounded}
                  actionLabel="Manage Regularization →"
                  onAction={() => navigate('/attendance')}
                />
              )}
              {canViewMyRoster && (
                <KPICardWithAction
                  title="Upcoming Shifts"
                  value={upcomingDuties.length}
                  description="From current published roster"
                  icon={ScheduleRounded}
                  actionLabel="Full Schedule →"
                  onAction={() => navigate('/roster')}
                />
              )}
            </KPIGrid>
          )}

          {(canViewMyLeaves || canViewTodayAttendance) && (
            <Box sx={sx.operationalGrid}>
              {canViewMyLeaves && (
                <QueueListCard
                  title={`My Leave Requests (${monthLabel})`}
                  subtitle="Latest leave applications and approval status"
                  count={pendingLeavesCount}
                  items={leaveRequestItems}
                  emptyMessage={`No leave requests found in ${monthLabel}.`}
                  actionLabel="Open Leaves"
                  onAction={() => navigate('/leaves')}
                />
              )}

              {canViewTodayAttendance && (
                <QueueListCard
                  title={`My Regularizations (${monthLabel})`}
                  subtitle="Attendance correction requests and status"
                  count={pendingRegsCount}
                  items={regularizationItems}
                  emptyMessage={`No regularization requests in ${monthLabel}.`}
                  actionLabel="Open Attendance"
                  onAction={() => navigate('/attendance')}
                />
              )}
            </Box>
          )}

          {(canViewWorkforceGraph || canViewAttendanceGraph || canViewLeaveGraph) && (
            <OperationalGraphsSection
              canViewWorkforce={canViewWorkforceGraph}
              canViewAttendance={canViewAttendanceGraph}
              canViewLeave={canViewLeaveGraph}
              workforceData={workforceGraphData}
              attendanceData={attendanceGraphData}
              leaveData={leaveGraphData}
              periodLabel={monthLabel}
            />
          )}
        </Stack>
      )}
    </>
  );
};

export default EmployeeOverviewView;
