import { useMemo } from 'react';
import { Box, Stack, Tooltip } from '@mui/material';
import { CheckRounded, CloseRounded, VisibilityRounded } from '@mui/icons-material';

import {
  formatDate,
  formatDateTime,
  formatTime12h as formatTime,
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

const REG_STATUS_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export function RegularizationRequestsTab({
  workforceRegularizations,
  search = '',
  onChangeSearch,
  month = '',
  onChangeMonth,
  year,
  onChangeYear,
  statusFilter = 'ALL',
  onChangeStatusFilter,
  onClearFilters,
  pagination,
  onPageChange,
  onLimitChange,
  loading,
  actionLoading,
  canApprove,
  canReject,
  onInspectRequest,
  onApproveRequest,
  onRejectRequest,
}) {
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

  const hasActiveFilters = Boolean(
    search.trim() || month || (statusFilter && statusFilter !== 'ALL'),
  );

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

  const renderActions = (row) => {
    const isPending = String(row.status || '').toUpperCase() === 'PENDING';
    return (
      <Stack direction="row" spacing={0.5} justifyContent="flex-start">
        <Tooltip title="View Request Details">
          <AppIconButton size="small" onClick={() => onInspectRequest(row)}>
            <VisibilityRounded fontSize="small" />
          </AppIconButton>
        </Tooltip>
        {isPending && canApprove && (
          <Tooltip title="Approve Request">
            <AppIconButton
              size="small"
              color="success"
              onClick={() => onApproveRequest(row)}
              disabled={actionLoading}
            >
              <CheckRounded fontSize="small" />
            </AppIconButton>
          </Tooltip>
        )}
        {isPending && canReject && (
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
  };

  const tablePagination = pagination
    ? {
        server: true,
        page: pagination.page || 1,
        pageSize: pagination.limit || 100,
        total: pagination.total || 0,
        rowsPerPageOptions: [10, 20, 50, 100],
        onPageChange,
        onRowsPerPageChange: onLimitChange,
      }
    : true;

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
        {REG_STATUS_TABS.map((item) => (
          <AppButton
            key={item.value}
            variant={statusFilter === item.value ? 'primary' : 'text'}
            size="small"
            sx={sx.subTabBtn(statusFilter === item.value)}
            onClick={() => onChangeStatusFilter?.(item.value)}
          >
            {item.label}
          </AppButton>
        ))}
      </Box>

      <DataTable
        columns={columns}
        rows={Array.isArray(workforceRegularizations) ? workforceRegularizations : []}
        getRowKey={(row) => row._id}
        renderCell={(row, column) =>
          typeof column.render === 'function'
            ? column.render(row)
            : row?.[column.key]
        }
        renderActions={renderActions}
        pagination={tablePagination}
        loading={loading}
        emptyTitle="No regularization requests found"
        emptyDescription="Attendance regularization requests submitted by hospital employees will appear here."
      />
    </Box>
  );
}

export default RegularizationRequestsTab;
