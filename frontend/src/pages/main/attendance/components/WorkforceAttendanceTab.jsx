import { useMemo } from 'react';
import {
  Box,
  Chip,
  Paper,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  CalendarTodayRounded,
  CheckCircleOutlineRounded,
  EventBusyRounded,
  EventNoteRounded,
  HourglassEmptyRounded,
} from '@mui/icons-material';

import {
  formatDate,
  formatDuration,
  formatTime12h as formatTime,
  getLocalDateKey,
  getTodayDateStr,
  MONTHS_LONG,
} from '../../../../utils/date';
import { colors } from '../../../../theme/tokens';
import { KPIGrid } from '../../../../layout';
import { attendanceStyles as sx } from '../styles';
import {
  AppButton,
  AppDatePicker,
  AppPagination,
  AppSearchInput,
  AppSelect,
  AppText,
  DataTable,
  EmptyState,
  InitialsAvatar,
  KPICard,
  Loading,
  StatusBadge,
  TableWrapper,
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

const formatSlashDate = (dateStr) => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return formatDate(dateStr);
  }
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
};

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

  const statsLabel = workforceDateFilter
    ? workforceDateFilter === getTodayDateStr()
      ? `Today (${formatDate(workforceDateFilter)})`
      : formatDate(workforceDateFilter)
    : workforceMonth
      ? `${MONTHS_LONG[workforceMonth - 1]} ${workforceYear}`
      : `Year ${workforceYear}`;

  const totalAccounted =
    (hospitalStats?.present ?? 0) +
    (hospitalStats?.halfDay ?? 0) +
    (hospitalStats?.absent ?? 0) +
    (hospitalStats?.onLeave ?? 0);

  const attendanceRate =
    hospitalStats?.attendanceRate ??
    (totalAccounted > 0
      ? Math.round((((hospitalStats?.present ?? 0) + (hospitalStats?.halfDay ?? 0)) / totalAccounted) * 100)
      : 0);

  const workforceKpiItems = [
    {
      status: 'PRESENT',
      title: 'Present',
      value: hospitalStats?.present ?? 0,
      icon: CheckCircleOutlineRounded,
      color: colors.success,
      description: 'Checked in on time',
    },
    {
      status: 'HALF_DAY',
      title: 'Half Day',
      value: hospitalStats?.halfDay ?? 0,
      icon: HourglassEmptyRounded,
      color: colors.warning,
      description: 'Partial shift logged',
    },
    {
      status: 'ABSENT',
      title: 'Absent',
      value: hospitalStats?.absent ?? 0,
      icon: EventBusyRounded,
      color: colors.error,
      description: 'Not checked in',
    },
    {
      status: 'ON_LEAVE',
      title: 'On Leave',
      value: hospitalStats?.onLeave ?? 0,
      icon: EventNoteRounded,
      color: colors.info,
      description: 'Approved leave',
    },
  ];

  const groupedRecords = useMemo(() => {
    const rows = Array.isArray(workforceHistory) ? workforceHistory : [];
    const groups = new Map();
    rows.forEach((row) => {
      const key = row.dateStr || getLocalDateKey(row.date) || 'unknown';
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key).push(row);
    });

    return Array.from(groups.keys())
      .sort((a, b) => String(b).localeCompare(String(a)))
      .map((dateKey) => {
        const records = groups.get(dateKey) || [];
        let presentCount = 0;
        let halfDayCount = 0;
        let absentCount = 0;
        let onLeaveCount = 0;
        records.forEach((rec) => {
          const st = String(rec.status || '').toUpperCase();
          if (st === 'PRESENT') presentCount += 1;
          else if (st === 'HALF_DAY') halfDayCount += 1;
          else if (st === 'ABSENT') absentCount += 1;
          else if (st === 'ON_LEAVE') onLeaveCount += 1;
        });
        return {
          dateKey,
          slashDate: formatSlashDate(dateKey),
          displayDate: formatDate(dateKey),
          records,
          presentCount,
          halfDayCount,
          absentCount,
          onLeaveCount,
        };
      });
  }, [workforceHistory]);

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
          <AppButton
            variant={!workforceDateFilter && workforceMonth ? 'primary' : 'outlined'}
            size="small"
            onClick={() =>
              onChangeMonth(workforceMonth || new Date().getMonth() + 1)
            }
          >
            Full Month
          </AppButton>
          {hasActiveFilter && onClearFilters ? (
            <AppButton variant="outlined" size="small" onClick={onClearFilters}>
              Clear
            </AppButton>
          ) : null}
        </Stack>
      </Stack>

      {hospitalStats ? (
        <Box sx={{ mb: 3 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1}
            sx={{ mb: 1.5 }}
          >
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <AppText
                variant="caption"
                sx={{
                  color: colors.secondaryText,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                Hospital Overview • {statsLabel}
              </AppText>
              {workforceSearch.trim() ? (
                <Chip
                  size="small"
                  label={`Filtered: "${workforceSearch.trim()}"`}
                  variant="outlined"
                />
              ) : null}
            </Stack>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {onChangeStatus ? (
                <Chip
                  label={`All Statuses (${totalAccounted})`}
                  size="small"
                  color={!workforceStatus ? 'primary' : 'default'}
                  variant={!workforceStatus ? 'filled' : 'outlined'}
                  clickable
                  onClick={() => onChangeStatus('')}
                />
              ) : null}
              {(hospitalStats.activeStaff ?? 0) > 0 ? (
                <Chip
                  label={`Active Staff: ${hospitalStats.activeStaff}`}
                  size="small"
                  variant="outlined"
                />
              ) : null}
              <Chip
                label={`Attendance Rate: ${attendanceRate}%`}
                size="small"
                color={attendanceRate >= 75 ? 'success' : attendanceRate >= 40 ? 'warning' : 'default'}
                variant="outlined"
              />
              <Chip
                label={`Total Hours: ${formatDuration(hospitalStats.totalWorkingMinutes || 0)}`}
                size="small"
                variant="outlined"
              />
              <Chip
                label={`Avg: ${hospitalStats.averageWorkingHoursPerDay ?? '0.0'}h / day`}
                size="small"
                variant="outlined"
              />
            </Stack>
          </Stack>

          <KPIGrid>
            {workforceKpiItems.map((item) => {
              const isSelected = workforceStatus === item.status;
              return (
                <Box
                  key={item.status}
                  role={onChangeStatus ? 'button' : undefined}
                  tabIndex={onChangeStatus ? 0 : undefined}
                  onClick={
                    onChangeStatus
                      ? () => onChangeStatus(isSelected ? '' : item.status)
                      : undefined
                  }
                  onKeyDown={
                    onChangeStatus
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onChangeStatus(isSelected ? '' : item.status);
                          }
                        }
                      : undefined
                  }
                  sx={{
                    cursor: onChangeStatus ? 'pointer' : 'default',
                    borderRadius: '14px',
                    transition: 'transform 150ms ease',
                    ...(onChangeStatus
                      ? { '&:hover': { transform: 'translateY(-1px)' } }
                      : {}),
                  }}
                >
                  <KPICard
                    title={item.title}
                    value={item.value}
                    icon={item.icon}
                    color={item.color}
                    description={
                      isSelected
                        ? 'Filtered • Click to clear'
                        : onChangeStatus
                          ? `${item.description} • Click to filter`
                          : item.description
                    }
                    sx={
                      isSelected
                        ? {
                            borderColor: item.color,
                            boxShadow: `0 0 0 2px ${item.color}33`,
                          }
                        : {}
                    }
                  />
                </Box>
              );
            })}
          </KPIGrid>
        </Box>
      ) : null}

      {loading ? (
        <Loading />
      ) : groupedRecords.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{
            p: 4,
            borderRadius: '14px',
            borderColor: colors.border,
            backgroundColor: colors.card,
          }}
        >
          <EmptyState
            title="No workforce records found"
            description="Attendance records for your hospital workforce will appear here."
          />
        </Paper>
      ) : (
        <Stack spacing={2.5}>
          {groupedRecords.map((group) => (
            <TableWrapper key={group.dateKey}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={1}
                sx={{
                  px: 2,
                  py: 1.25,
                  borderBottom: `1px solid ${colors.borderSoft}`,
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <CalendarTodayRounded sx={{ fontSize: 16, color: colors.primary }} />
                  <AppText variant="subtitle2" sx={{ fontWeight: 700, color: colors.foreground }}>
                    {group.slashDate}
                  </AppText>
                  <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                    ({group.displayDate})
                  </AppText>
                </Stack>

                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={`${group.records.length} Staff`}
                  />
                  {group.presentCount > 0 ? (
                    <Chip
                      size="small"
                      color="success"
                      variant="outlined"
                      label={`Present: ${group.presentCount}`}
                    />
                  ) : null}
                  {group.halfDayCount > 0 ? (
                    <Chip
                      size="small"
                      color="warning"
                      variant="outlined"
                      label={`Half Day: ${group.halfDayCount}`}
                    />
                  ) : null}
                  {group.absentCount > 0 ? (
                    <Chip
                      size="small"
                      color="error"
                      variant="outlined"
                      label={`Absent: ${group.absentCount}`}
                    />
                  ) : null}
                  {group.onLeaveCount > 0 ? (
                    <Chip
                      size="small"
                      color="info"
                      variant="outlined"
                      label={`On Leave: ${group.onLeaveCount}`}
                    />
                  ) : null}
                </Stack>
              </Stack>

              <DataTable
                columns={WORKFORCE_COLUMNS}
                rows={group.records}
                getRowKey={(row) => row._id}
                renderCell={(row, column) =>
                  typeof column.render === 'function'
                    ? column.render(row)
                    : row?.[column.key]
                }
                pagination={false}
                wrapperSx={{
                  border: 'none',
                  borderRadius: 0,
                  backgroundColor: 'transparent',
                  backgroundImage: 'none',
                  backdropFilter: 'none',
                  WebkitBackdropFilter: 'none',
                  boxShadow: 'none',
                }}
              />
            </TableWrapper>
          ))}

          {pagination ? (
            <TableWrapper>
              <AppPagination
                count={pagination.total || 0}
                page={Math.max(0, (pagination.page || 1) - 1)}
                rowsPerPage={pagination.limit || 100}
                rowsPerPageOptions={[10, 20, 50, 100]}
                onPageChange={(_e, nextPage) => onPageChange?.(nextPage + 1)}
                onRowsPerPageChange={(e) =>
                  onLimitChange?.(parseInt(e.target.value, 10))
                }
              />
            </TableWrapper>
          ) : null}
        </Stack>
      )}
    </Box>
  );
}

export default WorkforceAttendanceTab;
