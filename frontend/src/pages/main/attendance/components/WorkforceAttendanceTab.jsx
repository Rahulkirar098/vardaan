import { useMemo } from 'react';
import {
  Box,
  Chip,
  Paper,
  Stack,
} from '@mui/material';
import { CalendarMonthRounded } from '@mui/icons-material';

import {
  formatDate,
  formatDuration,
  formatTime12h as formatTime,
  getTodayDateStr,
} from '../../../../utils/date';
import { colors } from '../../../../theme/tokens';
import { attendanceStyles as sx } from '../styles';
import {
  AppButton,
  AppDatePicker,
  AppSearchInput,
  AppSelect,
  AppText,
  DataTable,
  EmptyState,
  InitialsAvatar,
  MainContentLoader,
  StatusBadge,
} from '../../../../components/common';

const WORKFORCE_MONTH_OPTIONS = [
  { value: '', label: 'All Months' },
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

const WORKFORCE_STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'PRESENT', label: 'Present' },
  { value: 'HALF_DAY', label: 'Half Day' },
  { value: 'ABSENT', label: 'Absent' },
];

const WORKFORCE_COLUMNS = [
  {
    key: 'employee',
    label: 'Employee',
    render: (row) => {
      const emp = row.employeeId || {};
      const name = emp.firstName
        ? `${emp.firstName} ${emp.lastName}`
        : 'Staff Employee';
      return (
        <Stack direction="row" spacing={1.5} alignItems="center">
          <InitialsAvatar name={name} size={34} src={emp.avatarUrl} />
          <Box>
            <AppText
              variant="body2"
              sx={{ fontWeight: 700, color: colors.foreground }}
              noWrap
            >
              {name}
            </AppText>
            <AppText
              variant="caption"
              sx={{ color: colors.secondaryText }}
              noWrap
            >
              {emp.employeeId || '—'} • {emp.positionId?.name || 'Staff'}
            </AppText>
          </Box>
        </Stack>
      );
    },
  },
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
    label: 'Duration',
    render: (row) => (
      <AppText variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
        {formatDuration(row.workingMinutes)}
      </AppText>
    ),
  },
];

export function WorkforceAttendanceTab({
  workforceHistory,
  workforceSearch,
  onChangeSearch,
  workforceMonth,
  onChangeMonth,
  workforceYear,
  onChangeYear,
  workforceDateFilter,
  onChangeDateFilter,
  workforceStatus = '',
  onChangeStatus,
  onClearFilters,
  loading,
}) {
  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo(() => {
    const base = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];
    if (workforceYear && !base.includes(workforceYear)) {
      base.push(workforceYear);
    }
    return base
      .sort((a, b) => b - a)
      .map((y) => ({ value: y, label: String(y) }));
  }, [currentYear, workforceYear]);

  const filteredRecords = useMemo(() => {
    if (!Array.isArray(workforceHistory) || workforceHistory.length === 0) {
      return [];
    }

    const searchLower = workforceSearch.trim().toLowerCase();
    const monthPrefix =
      workforceMonth && workforceYear && !workforceDateFilter
        ? `${workforceYear}-${String(workforceMonth).padStart(2, '0')}`
        : '';

    return workforceHistory.filter((item) => {
      const emp = item.employeeId || {};
      const name = `${emp.firstName || ''} ${emp.lastName || ''}`
        .trim()
        .toLowerCase();
      const code = String(emp.employeeId || '').toLowerCase();
      const position = String(emp.positionId?.name || '').toLowerCase();
      const itemDate =
        item.dateStr || (item.date ? getTodayDateStr(item.date) : '');

      const matchesSearch =
        !searchLower ||
        name.includes(searchLower) ||
        code.includes(searchLower) ||
        position.includes(searchLower);
      const matchesDate =
        !workforceDateFilter || itemDate === workforceDateFilter;
      const matchesMonth = !monthPrefix || itemDate.startsWith(monthPrefix);
      const matchesStatus =
        !workforceStatus ||
        String(item.status || '').toUpperCase() === workforceStatus;

      return matchesSearch && matchesDate && matchesMonth && matchesStatus;
    });
  }, [
    workforceHistory,
    workforceSearch,
    workforceDateFilter,
    workforceMonth,
    workforceYear,
    workforceStatus,
  ]);

  const summaryStats = useMemo(() => {
    let present = 0;
    let halfDay = 0;
    let absent = 0;
    let totalMinutes = 0;
    filteredRecords.forEach((rec) => {
      const status = String(rec.status || '').toUpperCase();
      if (status === 'HALF_DAY') halfDay += 1;
      else if (status === 'ABSENT') absent += 1;
      else present += 1;
      totalMinutes += Number(rec.workingMinutes) || 0;
    });
    return {
      total: filteredRecords.length,
      present,
      halfDay,
      absent,
      totalMinutes,
    };
  }, [filteredRecords]);

  const groupedWorkforceHistory = useMemo(() => {
    if (filteredRecords.length === 0) {
      return [];
    }

    const groupsMap = new Map();
    filteredRecords.forEach((item) => {
      const rawDate =
        item.dateStr || (item.date ? getTodayDateStr(item.date) : '');
      if (!groupsMap.has(rawDate)) {
        groupsMap.set(rawDate, []);
      }
      groupsMap.get(rawDate).push(item);
    });

    const sortedDates = Array.from(groupsMap.keys()).sort((a, b) =>
      b.localeCompare(a),
    );

    return sortedDates.map((dateKey) => ({
      dateStr: dateKey,
      formattedDate: formatDate(dateKey),
      records: groupsMap.get(dateKey),
    }));
  }, [filteredRecords]);

  const hasActiveFilter = Boolean(
    workforceSearch.trim() ||
      workforceMonth ||
      workforceDateFilter ||
      workforceStatus,
  );

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', lg: 'center' }}
        spacing={2}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <AppText variant="h6" sx={sx.sectionHeading}>
            Hospital Workforce Attendance
          </AppText>
          <AppText variant="body2" sx={sx.sectionSubheading}>
            Filter by employee, month &amp; year, or exact date to inspect attendance logs.
          </AppText>
        </Box>

        <Stack
          direction="row"
          spacing={1.25}
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
        >
          <AppSearchInput
            size="small"
            placeholder="Search employee, ID, position..."
            value={workforceSearch}
            onChange={(e) => onChangeSearch(e.target.value)}
            sx={{ width: { xs: '100%', sm: 220 } }}
          />
          <AppSelect
            size="small"
            label="Month"
            value={workforceMonth}
            options={WORKFORCE_MONTH_OPTIONS}
            onChange={(e) => {
              const val = e.target.value;
              onChangeMonth(val === '' ? '' : Number(val));
            }}
            sx={{ width: { xs: '48%', sm: 145 } }}
          />
          <AppSelect
            size="small"
            label="Year"
            value={workforceYear}
            options={yearOptions}
            onChange={(e) => onChangeYear(Number(e.target.value))}
            sx={{ width: { xs: '48%', sm: 105 } }}
          />
          {onChangeStatus ? (
            <AppSelect
              size="small"
              label="Status"
              value={workforceStatus}
              options={WORKFORCE_STATUS_OPTIONS}
              onChange={(e) => onChangeStatus(e.target.value)}
              sx={{ width: { xs: '48%', sm: 140 } }}
            />
          ) : null}
          <AppDatePicker
            size="small"
            label="Exact Date"
            value={workforceDateFilter}
            onChange={(e) => onChangeDateFilter(e.target.value)}
            sx={{ width: { xs: '100%', sm: 165 } }}
          />
          {hasActiveFilter && onClearFilters ? (
            <AppButton variant="outlined" size="small" onClick={onClearFilters}>
              Clear
            </AppButton>
          ) : null}
        </Stack>
      </Stack>

      {hasActiveFilter && summaryStats.total > 0 ? (
        <Paper
          variant="outlined"
          sx={{
            p: 1.5,
            px: 2,
            mb: 2.5,
            borderRadius: '12px',
            backgroundColor: colors.background,
            border: `1px solid ${colors.border}`,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1.5,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <AppText variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
            Filtered Summary ({summaryStats.total} record{summaryStats.total === 1 ? '' : 's'})
          </AppText>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={`Present: ${summaryStats.present}`} size="small" color="success" variant="outlined" />
            <Chip label={`Half Day: ${summaryStats.halfDay}`} size="small" color="warning" variant="outlined" />
            <Chip label={`Absent: ${summaryStats.absent}`} size="small" color="error" variant="outlined" />
            <Chip
              label={`Total Hours: ${formatDuration(summaryStats.totalMinutes)}`}
              size="small"
              color="info"
              variant="outlined"
            />
          </Stack>
        </Paper>
      ) : null}

      {loading ? (
        <MainContentLoader />
      ) : groupedWorkforceHistory.length === 0 ? (
        <EmptyState
          title="No workforce records found"
          description="Attendance records for your hospital workforce will appear here."
        />
      ) : (
        <Stack spacing={3.5}>
          {groupedWorkforceHistory.map((group) => (
            <Box key={group.dateStr}>
              <Paper variant="outlined" sx={sx.workforceDateHeader}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <CalendarMonthRounded
                    sx={{ color: colors.foreground, fontSize: 22 }}
                  />
                  <AppText
                    variant="subtitle1"
                    sx={{ fontWeight: 800, color: colors.foreground }}
                  >
                    {group.formattedDate}
                  </AppText>
                </Stack>

                <Chip
                  label={`${group.records.length} Employee${group.records.length !== 1 ? 's' : ''}`}
                  size="small"
                  sx={sx.workforceCountChip}
                />
              </Paper>

              <DataTable
                columns={WORKFORCE_COLUMNS}
                rows={group.records}
                getRowKey={(row) => row._id}
                renderCell={(row, column) =>
                  typeof column.render === 'function'
                    ? column.render(row)
                    : row?.[column.key]
                }
                loading={false}
              />
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}

export default WorkforceAttendanceTab;
