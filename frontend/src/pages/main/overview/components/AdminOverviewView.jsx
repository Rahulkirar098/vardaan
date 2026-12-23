import { Box, Stack } from '@mui/material';
import {
  AccessTimeRounded,
  AddRounded,
  ArrowForwardRounded,
  BadgeRounded,
  EventNoteRounded,
  GroupRounded,
  RefreshRounded,
  ScheduleRounded,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import {
  AppButton,
  ErrorState,
  KPICard,
  KPICardWithAction,
  MainContentLoader,
  PageHeader,
} from '../../../../components/common';
import { KPIGrid } from '../../../../layout';
import { MonthYearFilterBar } from './MonthYearFilterBar';
import OperationalGraphsSection from './OperationalGraphsSection';
import OverviewSectionCard from './OverviewSectionCard';
import { overviewStyles as sx } from '../styles';

const AdminOverviewView = ({
  greeting,
  userName,
  hospital,
  stats,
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
  canViewAttendance,
  canViewLeaves,
  canViewRoster,
  canViewWorkforceGraph,
  canViewAttendanceGraph,
  canViewLeaveGraph,
  workforceGraphData,
  attendanceGraphData,
  leaveGraphData,
}) => {
  const navigate = useNavigate();
  const hospitalDisplayName = hospital?.name || 'Vardaan Multispeciality Hospital';
  const monthlyAttendance = stats.monthlyAttendance ?? stats.todayAttendance ?? 0;
  const monthlyPendingLeaves = stats.monthlyPendingLeaves ?? stats.pendingLeaves ?? 0;
  const monthlyRosterAssigned = stats.monthlyRosterAssigned ?? stats.todayRosterAssigned ?? 0;
  const monthlyPendingRegs = stats.monthlyPendingRegularizations ?? stats.pendingRegularizations ?? 0;

  return (
    <>
      <PageHeader
        title={`${greeting}, ${userName}`}
        description={`${hospitalDisplayName} · Overview of hospital operations and team.`}
        actions={
          <Stack direction="row" spacing={1.5} sx={sx.adminActionsRow}>
            <AppButton
              variant="outlined"
              size="small"
              startIcon={<RefreshRounded />}
              onClick={onRefresh}
              loading={refreshing}
            >
              Refresh
            </AppButton>

            <AppButton
              variant="secondary"
              size="small"
              startIcon={<AddRounded sx={{ fontSize: 18 }} />}
              onClick={() => navigate('/employees')}
            >
              Add Employee
            </AppButton>

            <AppButton
              variant="secondary"
              size="small"
              startIcon={<AddRounded sx={{ fontSize: 18 }} />}
              onClick={() => navigate('/positions')}
            >
              Create Position
            </AppButton>

            <AppButton
              variant="primary"
              size="small"
              startIcon={<AddRounded sx={{ fontSize: 18 }} />}
              onClick={() => navigate('/roster')}
            >
              Create Roster
            </AppButton>
          </Stack>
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

          <KPIGrid>
            <KPICard
              title="Total Workforce"
              value={stats.totalEmployees || stats.activeEmployees || stats.hrCount || 0}
              footer="All employees"
              icon={GroupRounded}
            />

            <KPICard
              title="Active Staff"
              value={stats.activeEmployees || stats.totalEmployees || 0}
              footer="Currently employed"
              icon={BadgeRounded}
            />

            <KPICardWithAction
              title={`Attendance (${monthLabel})`}
              value={monthlyAttendance}
              description={
                isCurrentMonth
                  ? `Today: ${stats.todayAttendance ?? 0} recorded`
                  : `Total logs in ${monthLabel}`
              }
              icon={AccessTimeRounded}
              actionLabel="View Attendance →"
              onAction={() => navigate('/attendance')}
            />

            <KPICardWithAction
              title={`Pending Leaves (${monthLabel})`}
              value={monthlyPendingLeaves}
              description={
                monthlyPendingLeaves > 0
                  ? 'Action required — pending staff approvals'
                  : `All leave requests clear in ${monthLabel}`
              }
              icon={EventNoteRounded}
              actionLabel="Review Leaves →"
              onAction={() => navigate('/leaves')}
            />

            <KPICardWithAction
              title={`Scheduled Shifts (${monthLabel})`}
              value={monthlyRosterAssigned}
              description={
                isCurrentMonth
                  ? `Today: ${stats.todayRosterAssigned ?? 0} assigned`
                  : `Roster shifts in ${monthLabel}`
              }
              icon={ScheduleRounded}
              actionLabel="Manage Roster →"
              onAction={() => navigate('/roster')}
            />

            <KPICardWithAction
              title={`Regularizations (${monthLabel})`}
              value={monthlyPendingRegs}
              description={
                monthlyPendingRegs > 0
                  ? 'Action required — pending time corrections'
                  : `No pending requests in ${monthLabel}`
              }
              icon={AccessTimeRounded}
              actionLabel="Review Requests →"
              onAction={() => navigate('/attendance')}
            />
          </KPIGrid>

          <OperationalGraphsSection
            canViewWorkforce={canViewWorkforceGraph}
            canViewAttendance={canViewAttendanceGraph}
            canViewLeave={canViewLeaveGraph}
            workforceData={workforceGraphData}
            attendanceData={attendanceGraphData}
            periodLabel={monthLabel}
            leaveData={
              leaveGraphData || {
                pending: monthlyPendingLeaves,
                approved: leaveGraphData?.approved || 0,
                rejected: leaveGraphData?.rejected || 0,
                total: monthlyPendingLeaves,
              }
            }
          />

          <Box sx={sx.operationalGrid}>
            {canViewAttendance && (
              <OverviewSectionCard
                title={`Attendance · ${monthLabel}`}
                subtitle="Track attendance records and check-in or check-out times."
                value={monthlyAttendance}
                valueLabel={
                  isCurrentMonth
                    ? `Records this month (${stats.todayAttendance ?? 0} today)`
                    : `Attendance records in ${monthLabel}`
                }
                icon={AccessTimeRounded}
                action={
                  <AppButton
                    variant="secondary"
                    size="small"
                    endIcon={<ArrowForwardRounded fontSize="small" />}
                    onClick={() => navigate('/attendance')}
                  >
                    Open Attendance Log
                  </AppButton>
                }
              />
            )}

            {canViewLeaves && (
              <OverviewSectionCard
                title={`Leave Management · ${monthLabel}`}
                subtitle="Review and approve staff leave requests."
                value={monthlyPendingLeaves}
                valueLabel={
                  monthlyPendingLeaves === 1
                    ? '1 request needs review'
                    : `${monthlyPendingLeaves} requests need review`
                }
                icon={EventNoteRounded}
                action={
                  <AppButton
                    variant="secondary"
                    size="small"
                    endIcon={<ArrowForwardRounded fontSize="small" />}
                    onClick={() => navigate('/leaves')}
                  >
                    Review Leave Requests
                  </AppButton>
                }
              />
            )}

            {canViewRoster && (
              <OverviewSectionCard
                title={`Roster & Duty Planning · ${monthLabel}`}
                subtitle="Manage shift templates, published schedules, and duty assignments."
                value={monthlyRosterAssigned}
                valueLabel={
                  isCurrentMonth
                    ? `Shifts this month (${stats.todayRosterAssigned ?? 0} today)`
                    : `Shifts scheduled in ${monthLabel}`
                }
                icon={ScheduleRounded}
                action={
                  <AppButton
                    variant="secondary"
                    size="small"
                    endIcon={<ArrowForwardRounded fontSize="small" />}
                    onClick={() => navigate('/roster')}
                  >
                    Manage Work Roster
                  </AppButton>
                }
              />
            )}

            {canViewAttendance && (
              <OverviewSectionCard
                title={`Attendance Regularization · ${monthLabel}`}
                subtitle="Approve or decline attendance correction requests."
                value={monthlyPendingRegs}
                valueLabel="Pending regularization requests"
                icon={AccessTimeRounded}
                action={
                  <AppButton
                    variant="secondary"
                    size="small"
                    endIcon={<ArrowForwardRounded fontSize="small" />}
                    onClick={() => navigate('/attendance')}
                  >
                    Review Regularizations
                  </AppButton>
                }
              />
            )}
          </Box>
        </>
      )}
    </>
  );
};

export default AdminOverviewView;
