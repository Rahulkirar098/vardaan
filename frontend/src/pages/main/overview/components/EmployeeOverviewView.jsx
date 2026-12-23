import { Box, Grid, Stack } from '@mui/material';
import {
  AccessTimeRounded,
  ArrowForwardRounded,
  BadgeRounded,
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
import { TodayAttendanceCard } from '../../../../components/features';
import { KPIGrid } from '../../../../layout';
import { formatTime12h as format12h } from '../../../../utils/date';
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
  canViewTodayAttendance,
  canViewMyRoster,
  canViewMyLeaves,
  canViewWorkforceGraph,
  canViewAttendanceGraph,
  canViewLeaveGraph,
  todayAttendanceState,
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

          <KPIGrid>
            {canViewMyLeaves && (
              <KPICardWithAction
                title="My Leaves"
                value={myLeaves.length}
                description={
                  pendingLeavesCount
                    ? `${pendingLeavesCount} request pending approval`
                    : 'No pending requests'
                }
                icon={EventNoteRounded}
                actionLabel="Apply Leave →"
                onAction={() => navigate('/leaves')}
              />
            )}
            {canViewTodayAttendance && (
              <>
                <KPICardWithAction
                  title="My Attendance"
                  value={attendanceSummaryValue}
                  description="View past attendance history"
                  icon={AccessTimeRounded}
                  actionLabel="Attendance History →"
                  onAction={() => navigate('/attendance')}
                />
                <KPICardWithAction
                  title="Regularization"
                  value={pendingRegsCount}
                  description={
                    pendingRegsCount ? 'Pending manager action' : 'No pending requests'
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
          />
        </>
      )}
    </>
  );
};

export default EmployeeOverviewView;
