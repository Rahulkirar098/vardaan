import { useMemo } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import DataTable from '../../../../components/DataTable';
import StatusBadge from '../../../../components/StatusBadge';
import { UnifiedCalendar } from '../../../../components/calendar';
import {
  formatDate,
  formatDuration,
  formatTime12h as formatTime,
} from '../../../../utils/dateUtils';
import { colors } from '../../../../theme/tokens';
import { attendanceStyles as sx } from '../style';

const MY_COLUMNS = [
  {
    key: 'dateStr',
    label: 'Date',
    render: (row) => (
      <Typography variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
        {formatDate(row.dateStr || row.date)}
      </Typography>
    ),
  },
  {
    key: 'status',
    label: 'Status',
    render: (row) => <StatusBadge status={row.status} />,
  },
  {
    key: 'checkIn',
    label: 'Check In',
    render: (row) => (
      <Typography variant="body2" sx={{ color: colors.foreground }}>
        {formatTime(row.checkIn)}
      </Typography>
    ),
  },
  {
    key: 'checkOut',
    label: 'Check Out',
    render: (row) => (
      <Typography variant="body2" sx={{ color: colors.foreground }}>
        {formatTime(row.checkOut)}
      </Typography>
    ),
  },
  {
    key: 'workingMinutes',
    label: 'Working Hours',
    render: (row) => (
      <Typography variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
        {formatDuration(row.workingMinutes)}
      </Typography>
    ),
  },
  {
    key: 'notes',
    label: 'Notes',
    render: (row) => (
      <Typography variant="caption" sx={{ color: colors.secondaryText }}>
        {row.notes || '—'}
      </Typography>
    ),
  },
];

export function MyAttendanceTab({
  myHistory,
  selectedDateStr,
  onSelectDate,
  loading,
}) {
  const combinedCalendarEvents = useMemo(
    () =>
      myHistory.map((att) => {
        let statusKey = 'approved';
        if (att.status === 'HALF_DAY') statusKey = 'pending';
        if (att.status === 'ABSENT') statusKey = 'rejected';

        return {
          _id: `att-${att._id}`,
          id: `att-${att._id}`,
          date: att.dateStr,
          startDate: att.dateStr,
          endDate: att.dateStr,
          status: statusKey,
          type: 'attendance',
          attendanceRecord: att,
        };
      }),
    [myHistory],
  );

  return (
    <Box sx={sx.sectionWrap}>
      <Box sx={sx.fullWidthMinZero}>
        <UnifiedCalendar
          events={combinedCalendarEvents}
          selectedDate={selectedDateStr}
          onDateSelect={onSelectDate}
          legend={
            <Stack direction="row" spacing={{ xs: 1.5, sm: 2.5 }} sx={sx.legendStack}>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box sx={sx.legendDot(colors.success)} />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Present
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box sx={sx.legendDot(colors.warning)} />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Half Day
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box sx={sx.legendDot(colors.error)} />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Absent
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box sx={sx.legendDot(colors.primary)} />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Today / Selected
                </Typography>
              </Stack>
            </Stack>
          }
        />
      </Box>

      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" sx={{ ...sx.sectionHeading, mb: 2 }}>
          Attendance History
        </Typography>
        <DataTable
          columns={MY_COLUMNS}
          rows={myHistory}
          getRowKey={(row) => row._id}
          renderCell={(row, column) =>
            typeof column.render === 'function'
              ? column.render(row)
              : row?.[column.key]
          }
          loading={loading}
          emptyTitle="No attendance records yet"
          emptyDescription="Your check-in and working duration history will appear here."
        />
      </Box>
    </Box>
  );
}

export default MyAttendanceTab;
