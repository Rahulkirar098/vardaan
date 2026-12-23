import { useMemo, useState } from 'react';
import { Box, Stack, Tooltip } from '@mui/material';
import { CheckRounded, CloseRounded, VisibilityRounded } from '@mui/icons-material';

import {
  formatDate,
  formatDateTime,
  formatTime12h as formatTime,
  getTodayDateStr,
  MONTHS_LONG,
} from '../../../../utils/date';
import { colors } from '../../../../theme/tokens';
import { attendanceStyles as sx } from '../styles';
import {
  AppButton,
  AppIconButton,
  AppSearchInput,
  AppSelect,
  AppText,
  DataTable,
  InitialsAvatar,
  StatusBadge,
} from '../../../../components/common';

const REG_MONTH_OPTIONS = [
  { value: '', label: 'All Months' },
  ...MONTHS_LONG.map((label, idx) => ({ value: idx + 1, label })),
];

export function RegularizationRequestsTab({
  workforceRegularizations,
  search = '',
  onChangeSearch,
  month = '',
  onChangeMonth,
  year,
  onChangeYear,
  onClearFilters,
  loading,
  actionLoading,
  canApprove,
  canReject,
  onInspectRequest,
  onApproveRequest,
  onRejectRequest,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const currentYear = new Date().getFullYear();

  const yearOptions = useMemo(() => {
    const base = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];
    if (year && !base.includes(year)) {
      base.push(year);
    }
    return base
      .sort((a, b) => b - a)
      .map((y) => ({ value: y, label: String(y) }));
  }, [currentYear, year]);

  const baseFilteredRequests = useMemo(() => {
    if (!Array.isArray(workforceRegularizations)) return [];
    const searchLower = search.trim().toLowerCase();
    const monthPrefix =
      month && year ? `${year}-${String(month).padStart(2, '0')}` : '';

    return workforceRegularizations.filter((item) => {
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
      const matchesMonth = !monthPrefix || itemDate.startsWith(monthPrefix);

      return matchesSearch && matchesMonth;
    });
  }, [workforceRegularizations, search, month, year]);

  const pendingCount = useMemo(
    () =>
      baseFilteredRequests.filter(
        (item) => String(item.status || '').toUpperCase() === 'PENDING',
      ).length,
    [baseFilteredRequests],
  );

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'ALL') {
      return baseFilteredRequests;
    }
    return baseFilteredRequests.filter(
      (item) => String(item.status || '').toUpperCase() === statusFilter,
    );
  }, [baseFilteredRequests, statusFilter]);

  const hasActiveFilters = Boolean(search.trim() || month);

  const columns = useMemo(
    () => [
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
              <InitialsAvatar name={name} size={34} />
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
        key: 'date',
        label: 'Date',
        render: (row) => (
          <AppText variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
            {formatDate(row.dateStr || row.date)}
          </AppText>
        ),
      },
      {
        key: 'requestedStatus',
        label: 'Requested Status',
        render: (row) => <StatusBadge status={row.requestedStatus} />,
      },
      {
        key: 'requestedCheckIn',
        label: 'Check In',
        render: (row) => (
          <AppText variant="body2" sx={{ color: colors.foreground }}>
            {formatTime(row.requestedCheckIn)}
          </AppText>
        ),
      },
      {
        key: 'requestedCheckOut',
        label: 'Check Out',
        render: (row) => (
          <AppText variant="body2" sx={{ color: colors.foreground }}>
            {formatTime(row.requestedCheckOut)}
          </AppText>
        ),
      },
      {
        key: 'reason',
        label: 'Reason',
        render: (row) => (
          <Tooltip title={row.reason || ''} arrow placement="top">
            <AppText
              variant="body2"
              sx={{
                color: colors.foreground,
                maxWidth: 200,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {row.reason || '—'}
            </AppText>
          </Tooltip>
        ),
      },
      {
        key: 'status',
        label: 'Status',
        render: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: 'submittedAt',
        label: 'Submitted',
        render: (row) => (
          <AppText variant="caption" sx={{ color: colors.secondaryText }}>
            {formatDateTime(row.submittedAt || row.createdAt)}
          </AppText>
        ),
      },
    ],
    [],
  );

  const renderActions = (row) => (
    <Stack direction="row" spacing={0.5} justifyContent="flex-start">
      <Tooltip title="View Request Details">
        <AppIconButton size="small" onClick={() => onInspectRequest(row)}>
          <VisibilityRounded fontSize="small" />
        </AppIconButton>
      </Tooltip>
      {row.status === 'PENDING' && canApprove && (
        <Tooltip title="Approve Request">
          <AppIconButton
            size="small"
            color="success"
            onClick={() => onApproveRequest(row._id)}
            disabled={actionLoading}
          >
            <CheckRounded fontSize="small" />
          </AppIconButton>
        </Tooltip>
      )}
      {row.status === 'PENDING' && canReject && (
        <Tooltip title="Reject Request">
          <AppIconButton
            size="small"
            color="error"
            onClick={() => onRejectRequest(row)}
            disabled={actionLoading}
          >
            <CloseRounded fontSize="small" />
          </AppIconButton>
        </Tooltip>
      )}
    </Stack>
  );

  return (
    <Box sx={sx.sectionWrap}>
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', lg: 'center' }}
        spacing={2}
        sx={{ mb: 2 }}
      >
        <Box>
          <AppText variant="h6" sx={sx.sectionHeading}>
            Hospital Regularization Requests
          </AppText>
          <AppText variant="body2" sx={sx.sectionSubheading}>
            Review, approve, or reject attendance regularization requests from
            hospital workforce.
          </AppText>
        </Box>

        <Stack
          direction="row"
          spacing={1.25}
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
        >
          {onChangeSearch ? (
            <AppSearchInput
              size="small"
              placeholder="Search employee, ID, position..."
              value={search}
              onChange={(e) => onChangeSearch(e.target.value)}
              sx={{ width: { xs: '100%', sm: 220 } }}
            />
          ) : null}
          {onChangeMonth ? (
            <AppSelect
              size="small"
              label="Month"
              value={month}
              options={REG_MONTH_OPTIONS}
              onChange={(e) => {
                const val = e.target.value;
                onChangeMonth(val === '' ? '' : Number(val));
              }}
              sx={{ width: { xs: '48%', sm: 145 } }}
            />
          ) : null}
          {onChangeYear ? (
            <AppSelect
              size="small"
              label="Year"
              value={year ?? currentYear}
              options={yearOptions}
              onChange={(e) => onChangeYear(Number(e.target.value))}
              sx={{ width: { xs: '48%', sm: 105 } }}
            />
          ) : null}
          {hasActiveFilters && onClearFilters ? (
            <AppButton variant="outlined" size="small" onClick={onClearFilters}>
              Clear
            </AppButton>
          ) : null}
        </Stack>
      </Stack>

      <Box sx={{ ...sx.subTabsWrap, mb: 2.5 }}>
        {[
          { value: 'ALL', label: 'All' },
          { value: 'PENDING', label: `Pending (${pendingCount})` },
          { value: 'APPROVED', label: 'Approved' },
          { value: 'REJECTED', label: 'Rejected' },
        ].map((item) => (
          <AppButton
            key={item.value}
            variant={statusFilter === item.value ? 'primary' : 'text'}
            size="small"
            sx={sx.subTabBtn(statusFilter === item.value)}
            onClick={() => setStatusFilter(item.value)}
          >
            {item.label}
          </AppButton>
        ))}
      </Box>

      <DataTable
        columns={columns}
        rows={filteredRequests}
        getRowKey={(row) => row._id}
        renderCell={(row, column) =>
          typeof column.render === 'function'
            ? column.render(row)
            : row?.[column.key]
        }
        renderActions={renderActions}
        loading={loading}
        emptyTitle="No regularization requests found"
        emptyDescription="Attendance regularization requests submitted by hospital employees will appear here."
      />
    </Box>
  );
}

export default RegularizationRequestsTab;
