import { useMemo } from 'react';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import { CalendarMonthRounded, SearchRounded } from '@mui/icons-material';
import { AppInput, MainContentLoader } from '../../../../components/common';
import DataTable from '../../../../components/DataTable';
import EmptyState from '../../../../components/EmptyState';
import InitialsAvatar from '../../../../components/InitialsAvatar';
import StatusBadge from '../../../../components/StatusBadge';
import {
  formatDate,
  formatDuration,
  formatTime12h as formatTime,
  getTodayDateStr,
} from '../../../../utils/dateUtils';
import { colors } from '../../../../theme/tokens';
import { attendanceStyles as sx } from '../style';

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
            <Typography
              variant="body2"
              sx={{ fontWeight: 700, color: colors.foreground }}
              noWrap
            >
              {name}
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: colors.secondaryText }}
              noWrap
            >
              {emp.employeeId || '—'} • {emp.positionId?.name || 'Staff'}
            </Typography>
          </Box>
        </Stack>
      );
    },
  },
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
    label: 'Duration',
    render: (row) => (
      <Typography variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
        {formatDuration(row.workingMinutes)}
      </Typography>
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
    <Box sx={{ mt: 2 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h6" sx={sx.sectionHeading}>
            Hospital Workforce Attendance
          </Typography>
          <Typography variant="body2" sx={sx.sectionSubheading}>
            Date-wise breakdown of attendance check-ins and working duration for
            hospital employees.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center">
          <AppInput
            size="small"
            placeholder="Search employee or ID..."
            value={workforceSearch}
            onChange={(e) => onChangeSearch(e.target.value)}
            startIcon={SearchRounded}
            sx={{ width: { xs: '100%', sm: 220 } }}
          />
          <AppInput
            type="date"
            size="small"
            value={workforceDateFilter}
            onChange={(e) => onChangeDateFilter(e.target.value)}
            sx={{ width: { xs: '100%', sm: 170 } }}
            InputLabelProps={{ shrink: true }}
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
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 800, color: colors.foreground }}
                  >
                    {group.formattedDate}
                  </Typography>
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
