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
              title="Today's Attendance"
              value={stats.todayAttendance}
              description="Attendance records recorded today"
              icon={AccessTimeRounded}
              actionLabel="View Attendance →"
              onAction={() => navigate('/attendance')}
            />

            <KPICardWithAction
              title="Pending Leave Requests"
              value={stats.pendingLeaves}
              description={
                stats.pendingLeaves > 0
                  ? 'Action required — pending staff approvals'
                  : 'All leave requests are up to date'
              }
              icon={EventNoteRounded}
              actionLabel="Review Leaves →"
              onAction={() => navigate('/leaves')}
            />

            <KPICardWithAction
              title="Today's Scheduled Staff"
              value={stats.todayRosterAssigned}
              description="Assigned in published roster today"
              icon={ScheduleRounded}
              actionLabel="Manage Roster →"
              onAction={() => navigate('/roster')}
            />

            <KPICardWithAction
              title="Pending Regularization"
              value={stats.pendingRegularizations}
              description={
                stats.pendingRegularizations > 0
                  ? 'Action required — pending time corrections'
                  : 'No pending regularization requests'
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
            leaveData={
              leaveGraphData || {
                pending: stats.pendingLeaves || 0,
                approved: leaveGraphData?.approved || 0,
                rejected: leaveGraphData?.rejected || 0,
                total: stats.pendingLeaves || 0,
              }
            }
          />

          <Box sx={sx.operationalGrid}>
            {canViewAttendance && (
              <OverviewSectionCard
                title="Attendance Today"
                subtitle="Track attendance records and check-in or check-out times."
                value={stats.todayAttendance}
                valueLabel="Staff with attendance recorded today"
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
                title="Leave Management"
                subtitle="Review and approve staff leave requests."
                value={stats.pendingLeaves}
                valueLabel={
                  stats.pendingLeaves === 1
                    ? '1 request needs review'
                    : `${stats.pendingLeaves} requests need review`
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
                title="Roster & Duty Planning"
                subtitle="Manage shift templates, published schedules, and duty assignments."
                value={stats.todayRosterAssigned}
                valueLabel="Staff assigned on published roster today"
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
                title="Attendance Regularization"
                subtitle="Approve or decline attendance correction requests."
                value={stats.pendingRegularizations}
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
