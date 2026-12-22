import { useMemo, useState } from 'react';
import { Box, Stack, Tooltip } from '@mui/material';
import { CheckRounded, CloseRounded, VisibilityRounded } from '@mui/icons-material';

import {
  formatDate,
  formatDateTime,
  formatTime12h as formatTime,
} from '../../../../utils/dateUtils';
import { colors } from '../../../../theme/tokens';
import { attendanceStyles as sx } from '../style';
import {
  AppButton,
  AppIconButton,
  AppText,
  DataTable,
  InitialsAvatar,
  StatusBadge,
} from '../../../../components/common';

export function RegularizationRequestsTab({
  workforceRegularizations,
  loading,
  actionLoading,
  canApprove,
  canReject,
  onInspectRequest,
  onApproveRequest,
  onRejectRequest,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');

  const pendingCount = useMemo(
    () =>
      workforceRegularizations.filter(
        (item) => String(item.status || '').toUpperCase() === 'PENDING',
      ).length,
    [workforceRegularizations],
  );

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'ALL') {
      return workforceRegularizations;
    }
    return workforceRegularizations.filter(
      (item) => String(item.status || '').toUpperCase() === statusFilter,
    );
  }, [workforceRegularizations, statusFilter]);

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
      <Box sx={{ mb: 2 }}>
        <AppText variant="h6" sx={sx.sectionHeading}>
          Hospital Regularization Requests
        </AppText>
        <AppText variant="body2" sx={sx.sectionSubheading}>
          Review, approve, or reject attendance regularization requests from
          hospital workforce.
        </AppText>
      </Box>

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
