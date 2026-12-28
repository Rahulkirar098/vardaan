import { useMemo } from 'react';
import {
  Box,
  Chip,
  Paper,
  Stack,
  Tooltip,
} from '@mui/material';

import {
  formatDate,
  formatDuration,
  formatTime12h as formatTime,
  getTodayDateStr,
  MONTHS_LONG,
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
  InitialsAvatar,
  StatusBadge,
} from '../../../../components/common';

const WORKFORCE_MONTH_OPTIONS = [
  { value: '', label: 'All Months' },
  ...MONTHS_LONG.map((label, idx) => ({ value: idx + 1, label })),
];

const WORKFORCE_STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'PRESENT', label: 'Present' },
  { value: 'HALF_DAY', label: 'Half Day' },
  { value: 'ABSENT', label: 'Absent' },
  { value: 'ON_LEAVE', label: 'On Leave' },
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
  {
    key: 'notes',
    label: 'Notes',
    render: (row) => (
      <Tooltip title={row.notes || ''} arrow placement="top">
        <AppText
          variant="caption"
          sx={{
            color: row.notes ? colors.secondaryText : colors.mutedForeground,
            maxWidth: 180,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            display: 'block',
          }}
        >
          {row.notes || '—'}
        </AppText>
      </Tooltip>
    ),
  },
];

export function WorkforceAttendanceTab({
  workforceHistory,
  hospitalStats,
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
  pagination,
  onPageChange,
  onLimitChange,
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

  const hasActiveFilter = Boolean(
    workforceSearch.trim() ||
      workforceMonth ||
      workforceDateFilter ||
      workforceStatus,
  );

  const statsLabel = workforceMonth
    ? `${MONTHS_LONG[workforceMonth - 1]} ${workforceYear}`
    : `Year ${workforceYear}`;

  const tablePagination = pagination
    ? {
        server: true,
        page: pagination.page || 1,
        pageSize: pagination.limit || 20,
        total: pagination.total || 0,
        rowsPerPageOptions: [10, 20, 50, 100],
        onPageChange,
        onRowsPerPageChange: onLimitChange,
      }
    : true;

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
          <AppButton
            variant={workforceDateFilter === getTodayDateStr() ? 'primary' : 'outlined'}
            size="small"
            onClick={() => onChangeDateFilter(getTodayDateStr())}
          >
            Today
          </AppButton>
          {hasActiveFilter && onClearFilters ? (
            <AppButton variant="outlined" size="small" onClick={onClearFilters}>
              Clear
            </AppButton>
          ) : null}
        </Stack>
      </Stack>

      {hospitalStats ? (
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
            Hospital Overview ({statsLabel})
          </AppText>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={`Present: ${hospitalStats.present ?? 0}`} size="small" color="success" variant="outlined" />
            <Chip label={`Half Day: ${hospitalStats.halfDay ?? 0}`} size="small" color="warning" variant="outlined" />
            <Chip
              label={`Absent: ${hospitalStats.absent ?? 0}`}
              size="small"
              color="error"
              variant={workforceStatus === 'ABSENT' ? 'filled' : 'outlined'}
              clickable={Boolean(onChangeStatus)}
              onClick={onChangeStatus ? () => onChangeStatus(workforceStatus === 'ABSENT' ? '' : 'ABSENT') : undefined}
            />
            <Chip label={`On Leave: ${hospitalStats.onLeave ?? 0}`} size="small" color="info" variant="outlined" />
            <Chip
              label={`Total Hours: ${formatDuration(hospitalStats.totalWorkingMinutes || 0)}`}
              size="small"
              variant="outlined"
            />
          </Stack>
        </Paper>
      ) : null}

      <DataTable
        columns={WORKFORCE_COLUMNS}
        rows={Array.isArray(workforceHistory) ? workforceHistory : []}
        getRowKey={(row) => row._id}
        renderCell={(row, column) =>
          typeof column.render === 'function'
            ? column.render(row)
            : row?.[column.key]
        }
        pagination={tablePagination}
        loading={loading}
        emptyTitle="No workforce records found"
        emptyDescription="Attendance records for your hospital workforce will appear here."
      />
    </Box>
  );
}

export default WorkforceAttendanceTab;
