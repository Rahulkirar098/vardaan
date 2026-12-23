import { useMemo } from 'react';
import { Box, Stack } from '@mui/material';

import {
  formatDate,
  formatDuration,
  formatTime12h as formatTime,
} from '../../../../utils/date';
import { colors } from '../../../../theme/tokens';
import { attendanceStyles as sx } from '../styles';
import {
  AppButton,
  AppSelect,
  AppText,
  DataTable,
  StatusBadge,
  UnifiedCalendar,
} from '../../../../components/common';

const MONTH_OPTIONS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

const MY_COLUMNS = [
  {
    key: 'dateStr',
    label: 'Date',
    render: (row) => (
      <AppText variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
        {formatDate(row.dateStr || row.date)}
      </AppText>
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
      <AppText variant="body2" sx={{ color: colors.foreground }}>
        {formatTime(row.checkIn)}
      </AppText>
    ),
  },
  {
    key: 'checkOut',
    label: 'Check Out',
    render: (row) => (
      <AppText variant="body2" sx={{ color: colors.foreground }}>
        {formatTime(row.checkOut)}
      </AppText>
    ),
  },
  {
    key: 'workingMinutes',
    label: 'Working Hours',
    render: (row) => (
      <AppText variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
        {formatDuration(row.workingMinutes)}
      </AppText>
    ),
  },
  {
    key: 'notes',
    label: 'Notes',
    render: (row) => (
      <AppText variant="caption" sx={{ color: colors.secondaryText }}>
        {row.notes || '—'}
      </AppText>
    ),
  },
];

export function MyAttendanceTab({
  myHistory,
  selectedDateStr,
  onSelectDate,
  selectedMonth,
  selectedYear,
  onChangeMonthYear,
  loading,
}) {
  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo(() => {
    const base = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];
    if (selectedYear && !base.includes(selectedYear)) {
      base.push(selectedYear);
    }
    return base
      .sort((a, b) => b - a)
      .map((y) => ({ value: y, label: String(y) }));
  }, [currentYear, selectedYear]);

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
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={1.5}
        sx={{ mb: 2 }}
      >
        <Box>
          <AppText variant="h6" sx={sx.sectionHeading}>
            Month-wise Attendance
          </AppText>
          <AppText variant="body2" sx={sx.sectionSubheading}>
            Select any month and year or browse the calendar to view your monthly logs.
          </AppText>
        </Box>

        <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
          <AppSelect
            size="small"
            label="Month"
            value={selectedMonth}
            options={MONTH_OPTIONS}
            onChange={(e) => onChangeMonthYear(Number(e.target.value), selectedYear)}
            sx={{ width: 150 }}
          />
          <AppSelect
            size="small"
            label="Year"
            value={selectedYear}
            options={yearOptions}
            onChange={(e) => onChangeMonthYear(selectedMonth, Number(e.target.value))}
            sx={{ width: 110 }}
          />
          <AppButton
            variant="outlined"
            size="small"
            onClick={() => {
              const now = new Date();
              onChangeMonthYear(now.getMonth() + 1, now.getFullYear());
            }}
          >
            This Month
          </AppButton>
        </Stack>
      </Stack>

      <Box sx={sx.fullWidthMinZero}>
        <UnifiedCalendar
          events={combinedCalendarEvents}
          selectedDate={selectedDateStr}
          onDateSelect={onSelectDate}
          onMonthChange={(year, month) => {
            if (year !== selectedYear || month !== selectedMonth) {
              onChangeMonthYear(month, year);
            }
          }}
          legend={
            <Stack direction="row" spacing={{ xs: 1.5, sm: 2.5 }} sx={sx.legendStack}>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box sx={sx.legendDot(colors.success)} />
                <AppText variant="caption" color="text.secondary" fontWeight={600}>
                  Present
                </AppText>
              </Stack>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box sx={sx.legendDot(colors.warning)} />
                <AppText variant="caption" color="text.secondary" fontWeight={600}>
                  Half Day
                </AppText>
              </Stack>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box sx={sx.legendDot(colors.error)} />
                <AppText variant="caption" color="text.secondary" fontWeight={600}>
                  Absent
                </AppText>
              </Stack>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box sx={sx.legendDot(colors.primary)} />
                <AppText variant="caption" color="text.secondary" fontWeight={600}>
                  Today / Selected
                </AppText>
              </Stack>
            </Stack>
          }
        />
      </Box>

      <Box sx={{ mt: 3 }}>
        <AppText variant="h6" sx={{ ...sx.sectionHeading, mb: 2 }}>
          Attendance History
        </AppText>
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
