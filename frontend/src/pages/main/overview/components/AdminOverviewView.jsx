import { Box, Stack } from '@mui/material';
import {
  AccessTimeRounded,
  AddRounded,
  BadgeRounded,
  EventBusyRounded,
  PendingActionsRounded,
  RefreshRounded,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import {
  AppButton,
  AppText,
  ErrorState,
  KPICard,
  KPICardWithAction,
  MainContentLoader,
  PageHeader,
} from '../../../../components/common';
import { KPIGrid } from '../../../../layout';
import { formatCalendarDate, formatDate, formatTime12h } from '../../../../utils/date';
import { MonthYearFilterBar } from './MonthYearFilterBar';
import OperationalGraphsSection from './OperationalGraphsSection';
import { QueueListCard } from './QueueListCard';
import { overviewStyles as sx } from '../styles';

const formatEmpName = (emp) => {
  if (!emp || typeof emp !== 'object') return 'Staff Member';
  return `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.email || 'Staff Member';
};

const AdminOverviewView = ({
  greeting,
  userName,
  hospital,
  stats,
  queues = {},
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

  const activeStaff = stats.activeEmployees || 0;
  const totalWorkforce = stats.totalEmployees || activeStaff;
  const todayAttendance = stats.todayAttendance || 0;
  const onLeaveTodayCount = stats.onLeaveTodayCount || 0;
  const pendingLeaves = stats.pendingLeaves || 0;
  const pendingRegs = stats.pendingRegularizations || 0;
  const needsActionTotal = pendingLeaves + pendingRegs;

  const pendingLeaveItems = (queues.pendingLeaveRequests || []).map((lv) => ({
    id: lv._id,
    avatarName: formatEmpName(lv.employeeId),
    primary: formatEmpName(lv.employeeId),
    secondary: `${formatCalendarDate(lv.startDate)} – ${formatCalendarDate(lv.endDate)} · ${lv.totalDays || 1} day${lv.totalDays === 1 ? '' : 's'}`,
    tag: lv.leaveType || 'LEAVE',
    status: lv.status || 'pending',
  }));

  const pendingRegItems = (queues.pendingRegularizationRequests || []).map((reg) => ({
    id: reg._id,
    avatarName: formatEmpName(reg.employeeId),
    primary: formatEmpName(reg.employeeId),
    secondary: `${formatDate(reg.dateStr || reg.date)}${reg.reason ? ` · ${reg.reason}` : ''}`,
    tag: reg.requestedStatus || 'PRESENT',
    status: reg.status || 'PENDING',
  }));

  const onLeaveTodayItems = (queues.onLeaveToday || []).map((lv) => ({
    id: lv._id,
    avatarName: formatEmpName(lv.employeeId),
    primary: formatEmpName(lv.employeeId),
    secondary: `${lv.employeeId?.positionId?.name || 'Staff'} · Until ${formatCalendarDate(lv.endDate)}`,
    tag: lv.leaveType || 'LEAVE',
  }));

  const todayShiftItems = (queues.todayRosterShifts || []).map((shift) => ({
    id: shift._id,
    avatarName: formatEmpName(shift.employeeId),
    primary: formatEmpName(shift.employeeId),
    secondary: `${shift.dutyArea || 'Duty Area'} · ${formatTime12h(shift.startTime)} – ${formatTime12h(shift.endTime)}`,
    tag: shift.shiftTitle || 'SHIFT',
  }));

  return (
    <>
      <PageHeader
        title={`${greeting}, ${userName}`}
        description={`${hospitalDisplayName} · Daily operational status and monthly analytics.`}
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
        <Stack spacing={3}>
          <Box>
            <AppText variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Today&apos;s Hospital Pulse
            </AppText>
            <KPIGrid>
              <KPICard
                title="Active Staff"
                value={activeStaff}
                footer={`${totalWorkforce} total registered employees`}
                icon={BadgeRounded}
              />

              <KPICardWithAction
                title="Checked In Today"
                value={todayAttendance}
                description={
                  activeStaff > 0
                    ? `${todayAttendance} of ${activeStaff} active staff recorded`
                    : 'Staff recorded today'
                }
                icon={AccessTimeRounded}
                actionLabel="View Attendance →"
                onAction={() => navigate('/attendance')}
              />

              <KPICardWithAction
                title="On Leave Today"
                value={onLeaveTodayCount}
                description={
                  onLeaveTodayCount > 0
                    ? `${onLeaveTodayCount} staff on approved leave today`
                    : 'Full team available today'
                }
                icon={EventBusyRounded}
                actionLabel="Who's On Leave →"
                onAction={() => navigate('/leaves')}
              />

              <KPICardWithAction
                title="Needs Action"
                value={needsActionTotal}
                description={`${pendingLeaves} leave · ${pendingRegs} regularization pending`}
                icon={PendingActionsRounded}
                actionLabel="Review Approvals →"
                onAction={() => navigate(pendingLeaves >= pendingRegs ? '/leaves' : '/attendance')}
              />
            </KPIGrid>
          </Box>

          <Box>
            <AppText variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary', mb: 1.5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Actionable Queues &amp; Today&apos;s Coverage
            </AppText>
            <Box sx={sx.operationalGrid}>
              {canViewLeaves && (
                <QueueListCard
                  title="Pending Leave Approvals"
                  subtitle="Requests waiting for manager decision"
                  count={pendingLeaves}
                  items={pendingLeaveItems}
                  emptyMessage="All leave requests are reviewed."
                  actionLabel="Review Leaves"
                  onAction={() => navigate('/leaves')}
                />
              )}

              {canViewAttendance && (
                <QueueListCard
                  title="Pending Regularizations"
                  subtitle="Time correction requests needing review"
                  count={pendingRegs}
                  items={pendingRegItems}
                  emptyMessage="No pending regularization requests."
                  actionLabel="Review Requests"
                  onAction={() => navigate('/attendance')}
                />
              )}

              {canViewLeaves && (
                <QueueListCard
                  title="Who's On Leave Today"
                  subtitle="Approved absences active today"
                  count={onLeaveTodayCount}
                  items={onLeaveTodayItems}
                  emptyMessage="No staff members are on leave today."
                  actionLabel="Open Calendar"
                  onAction={() => navigate('/leaves')}
                />
              )}

              {canViewRoster && (
                <QueueListCard
                  title="Today's Roster Coverage"
                  subtitle={`${stats.todayRosterAssigned || 0} shift assignment${(stats.todayRosterAssigned || 0) === 1 ? '' : 's'} scheduled today`}
                  count={stats.todayRosterAssigned || 0}
                  items={todayShiftItems}
                  emptyMessage="No roster shifts scheduled for today."
                  actionLabel="Manage Roster"
                  onAction={() => navigate('/roster')}
                />
              )}
            </Box>
          </Box>

          <Stack spacing={2}>
            <MonthYearFilterBar
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
              monthLabel={monthLabel}
              isCurrentMonth={isCurrentMonth}
              onChangeMonth={onChangeMonth}
              onChangeYear={onChangeYear}
              onResetCurrentMonth={onResetCurrentMonth}
            />

            <OperationalGraphsSection
              canViewWorkforce={canViewWorkforceGraph}
              canViewAttendance={canViewAttendanceGraph}
              canViewLeave={canViewLeaveGraph}
              workforceData={workforceGraphData}
              attendanceData={attendanceGraphData}
              periodLabel={monthLabel}
              leaveData={
                leaveGraphData || {
                  pending: stats.monthlyPendingLeaves ?? pendingLeaves,
                  approved: 0,
                  rejected: 0,
                  total: stats.monthlyPendingLeaves ?? pendingLeaves,
                }
              }
            />
          </Stack>
        </Stack>
      )}
    </>
  );
};

export default AdminOverviewView;
