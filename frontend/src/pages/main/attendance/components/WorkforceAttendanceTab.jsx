import { useMemo } from 'react';
import {
  Box,
  Chip,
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
      const posName = emp.positionId?.name || 'Staff';
      return (
        <Stack direction="row" spacing={1.5} alignItems="center">
          <InitialsAvatar name={name} size={34} src={emp.avatarUrl} />
          <Box sx={{ minWidth: 0 }}>
            <AppText
              variant="body2"
              sx={{ fontWeight: 700, color: '#0F172A' }}
              noWrap
            >
              {name}
            </AppText>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.25 }}>
              <AppText variant="caption" sx={{ color: '#64748B', fontWeight: 500 }} noWrap>
                {emp.employeeId || '—'}
              </AppText>
              <Box
                component="span"
                sx={{
                  px: 0.75,
                  py: 0.1,
                  borderRadius: '4px',
                  backgroundColor: '#F1F5F9',
                  color: '#475569',
                  fontSize: '0.625rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  lineHeight: 1.5,
                }}
              >
                {posName}
              </Box>
            </Stack>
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
      color: colors.status.success.main,
    },
    {
      status: 'HALF_DAY',
      title: 'Half Day',
      value: hospitalStats?.halfDay ?? 0,
      icon: HourglassEmptyRounded,
      color: colors.status.warning.main,
    },
    {
      status: 'ABSENT',
      title: 'Absent',
      value: hospitalStats?.absent ?? 0,
      icon: EventBusyRounded,
      color: colors.status.danger.main,
    },
    {
      status: 'ON_LEAVE',
      title: 'On Leave',
      value: hospitalStats?.onLeave ?? 0,
      icon: EventNoteRounded,
      color: colors.status.info.main,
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

  const isTodaySelected = workforceDateFilter === getTodayDateStr();
  const isFullMonthSelected = !workforceDateFilter && Boolean(workforceMonth);

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <AppText variant="h6" sx={sx.sectionHeading}>
          Hospital Workforce Attendance
        </AppText>
        <AppText variant="body2" sx={sx.sectionSubheading}>
          Filter by employee, month &amp; year, or exact date to inspect attendance logs.
        </AppText>
      </Box>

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
                {statsLabel}
              </AppText>
              {(hospitalStats.activeStaff ?? 0) > 0 ? (
                <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                  {`• ${hospitalStats.activeStaff} Staff`}
                </AppText>
              ) : null}
              <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                {`• ${attendanceRate}% Rate`}
              </AppText>
              {hospitalStats.totalWorkingMinutes ? (
                <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                  {`• ${formatDuration(hospitalStats.totalWorkingMinutes)}`}
                </AppText>
              ) : null}
            </Stack>

            {onChangeStatus && workforceStatus ? (
              <Chip
                label="Show All Statuses"
                size="small"
                color="primary"
                variant="outlined"
                clickable
                onClick={() => onChangeStatus('')}
              />
            ) : null}
          </Stack>

          <KPIGrid>
            {workforceKpiItems.map((item) => {
              const isSelected = workforceStatus === item.status;
              return (
                <KPICard
                  key={item.status}
                  title={item.title}
                  value={item.value}
                  icon={item.icon}
                  color={item.color}
                  active={isSelected}
                  description={isSelected ? 'Filtered' : undefined}
                  onClick={
                    onChangeStatus
                      ? () => onChangeStatus(isSelected ? '' : item.status)
                      : undefined
                  }
                />
              );
            })}
          </KPIGrid>
        </Box>
      ) : null}

      <TableWrapper>
        <Box
          sx={{
            p: 2,
            borderBottom: '1px solid #F1F5F9',
            backgroundColor: '#FFFFFF',
          }}
        >
          <Stack spacing={1.5}>
            <AppSearchInput
              size="small"
              placeholder="Search employee name, ID, or role..."
              value={workforceSearch}
              onChange={(e) => onChangeSearch(e.target.value)}
              fullWidth
            />

            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', md: 'center' }}
              spacing={1.25}
            >
              <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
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
                  sx={{ width: { xs: '48%', sm: 165 } }}
                />
              </Stack>

              <Stack
                direction="row"
                spacing={0.5}
                alignItems="center"
                sx={{
                  p: 0.5,
                  borderRadius: '10px',
                  backgroundColor: '#F1F5F9',
                  border: '1px solid #E2E8F0',
                  alignSelf: { xs: 'flex-start', md: 'auto' },
                }}
              >
                <AppButton
                  variant={isTodaySelected ? 'primary' : 'text'}
                  size="small"
                  onClick={() => onChangeDateFilter(getTodayDateStr())}
                  sx={{
                    minWidth: 0,
                    px: 1.5,
                    borderRadius: '7px',
                    boxShadow: 'none',
                    ...(isTodaySelected
                      ? { backgroundColor: colors.primaryDark, color: colors.white }
                      : { color: '#475569' }),
                  }}
                >
                  Today
                </AppButton>
                <AppButton
                  variant={isFullMonthSelected ? 'primary' : 'text'}
                  size="small"
                  onClick={() =>
                    onChangeMonth(workforceMonth || new Date().getMonth() + 1)
                  }
                  sx={{
                    minWidth: 0,
                    px: 1.5,
                    borderRadius: '7px',
                    boxShadow: 'none',
                    ...(isFullMonthSelected
                      ? { backgroundColor: colors.primaryDark, color: colors.white }
                      : { color: '#475569' }),
                  }}
                >
                  Full Month
                </AppButton>
                {hasActiveFilter && onClearFilters ? (
                  <AppButton
                    variant="text"
                    size="small"
                    onClick={onClearFilters}
                    sx={{ minWidth: 0, px: 1.5, borderRadius: '7px', color: '#475569' }}
                  >
                    Clear
                  </AppButton>
                ) : null}
              </Stack>
            </Stack>
          </Stack>
        </Box>

        {loading ? (
          <Box sx={{ p: 4 }}>
            <Loading />
          </Box>
        ) : groupedRecords.length === 0 ? (
          <Box sx={{ p: 4 }}>
            <EmptyState
              title="No workforce records found"
              description="Attendance records for your hospital workforce will appear here."
            />
          </Box>
        ) : (
          <>
            {groupedRecords.map((group) => (
              <Box key={group.dateKey}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  spacing={1}
                  sx={{
                    px: 2.25,
                    py: 1.5,
                    backgroundColor: '#FFFFFF',
                    borderBottom: '1px solid #F1F5F9',
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <CalendarTodayRounded sx={{ fontSize: 16, color: '#64748B' }} />
                    <AppText variant="subtitle2" sx={{ fontWeight: 700, color: '#0F172A' }}>
                      {`${group.slashDate} (${group.displayDate})`}
                    </AppText>
                    <Chip
                      size="small"
                      label={`${group.records.length} Staff`}
                      sx={{
                        height: 24,
                        fontWeight: 600,
                        backgroundColor: '#F1F5F9',
                        color: '#475569',
                      }}
                    />
                    {group.presentCount > 0 ? (
                      <Chip
                        size="small"
                        label={`Present: ${group.presentCount}`}
                        sx={{
                          height: 24,
                          fontWeight: 600,
                          backgroundColor: colors.successLight,
                          color: colors.success,
                        }}
                      />
                    ) : null}
                    {group.halfDayCount > 0 ? (
                      <Chip
                        size="small"
                        label={`Half Day: ${group.halfDayCount}`}
                        sx={{
                          height: 24,
                          fontWeight: 600,
                          backgroundColor: colors.warningLight,
                          color: colors.warning,
                        }}
                      />
                    ) : null}
                    {group.absentCount > 0 ? (
                      <Chip
                        size="small"
                        label={`Absent: ${group.absentCount}`}
                        sx={{
                          height: 24,
                          fontWeight: 600,
                          backgroundColor: colors.errorLight,
                          color: colors.error,
                        }}
                      />
                    ) : null}
                    {group.onLeaveCount > 0 ? (
                      <Chip
                        size="small"
                        label={`On Leave: ${group.onLeaveCount}`}
                        sx={{
                          height: 24,
                          fontWeight: 600,
                          backgroundColor: colors.infoLight,
                          color: colors.info,
                        }}
                      />
                    ) : null}
                  </Stack>

                  <AppText variant="caption" sx={{ color: '#94A3B8', fontWeight: 500 }}>
                    Showing real-time synced logs
                  </AppText>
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
                    boxShadow: 'none',
                  }}
                />
              </Box>
            ))}

            {pagination ? (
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
            ) : null}
          </>
        )}
      </TableWrapper>
    </Box>
  );
}

export default WorkforceAttendanceTab;
