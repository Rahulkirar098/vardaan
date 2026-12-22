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
} from '../../../../utils/dateUtils';
import { colors } from '../../../../theme/tokens';
import { attendanceStyles as sx } from '../style';
import {
  AppDatePicker,
  AppSearchInput,
  AppText,
  DataTable,
  EmptyState,
  InitialsAvatar,
  MainContentLoader,
  StatusBadge,
} from '../../../../components/common';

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
  workforceDateFilter,
  onChangeDateFilter,
  loading,
}) {
  const groupedWorkforceHistory = useMemo(() => {
    if (!Array.isArray(workforceHistory) || workforceHistory.length === 0) {
      return [];
    }

    const searchLower = workforceSearch.trim().toLowerCase();

    const filtered = workforceHistory.filter((item) => {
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

      return matchesSearch && matchesDate;
    });

    const groupsMap = new Map();
    filtered.forEach((item) => {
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
  }, [workforceHistory, workforceSearch, workforceDateFilter]);

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <AppText variant="h6" sx={sx.sectionHeading}>
            Hospital Workforce Attendance
          </AppText>
          <AppText variant="body2" sx={sx.sectionSubheading}>
            Date-wise breakdown of attendance check-ins and working duration for
            hospital employees.
          </AppText>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center">
          <AppSearchInput
            size="small"
            placeholder="Search employee or ID..."
            value={workforceSearch}
            onChange={(e) => onChangeSearch(e.target.value)}
            sx={{ width: { xs: '100%', sm: 220 } }}
          />
          <AppDatePicker
            size="small"
            value={workforceDateFilter}
            onChange={(e) => onChangeDateFilter(e.target.value)}
            sx={{ width: { xs: '100%', sm: 170 } }}
          />
        </Stack>
      </Stack>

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
