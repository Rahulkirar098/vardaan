import { useMemo, useState } from 'react';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { CheckRounded, CloseRounded, VisibilityRounded } from '@mui/icons-material';
import { AppButton } from '../../../../components/common';
import DataTable from '../../../../components/DataTable';
import InitialsAvatar from '../../../../components/InitialsAvatar';
import StatusBadge from '../../../../components/StatusBadge';
import {
  formatDate,
  formatDateTime,
  formatTime12h as formatTime,
} from '../../../../utils/dateUtils';
import { colors } from '../../../../theme/tokens';
import { attendanceStyles as sx } from '../style';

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
        key: 'date',
        label: 'Date',
        render: (row) => (
          <Typography variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
            {formatDate(row.dateStr || row.date)}
          </Typography>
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
          <Typography variant="body2" sx={{ color: colors.foreground }}>
            {formatTime(row.requestedCheckIn)}
          </Typography>
        ),
      },
      {
        key: 'requestedCheckOut',
        label: 'Check Out',
        render: (row) => (
          <Typography variant="body2" sx={{ color: colors.foreground }}>
            {formatTime(row.requestedCheckOut)}
          </Typography>
        ),
      },
      {
        key: 'reason',
        label: 'Reason',
        render: (row) => (
          <Tooltip title={row.reason || ''} arrow placement="top">
            <Typography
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
            </Typography>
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
          <Typography variant="caption" sx={{ color: colors.secondaryText }}>
            {formatDateTime(row.submittedAt || row.createdAt)}
          </Typography>
        ),
      },
      {
        key: 'actions',
        label: 'Actions',
        render: (row) => (
          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
            <Tooltip title="View Request Details">
              <IconButton size="small" onClick={() => onInspectRequest(row)}>
                <VisibilityRounded fontSize="small" />
              </IconButton>
            </Tooltip>
            {row.status === 'PENDING' && canApprove && (
              <Tooltip title="Approve Request">
                <IconButton
                  size="small"
                  color="success"
                  onClick={() => onApproveRequest(row._id)}
                  disabled={actionLoading}
                >
                  <CheckRounded fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            {row.status === 'PENDING' && canReject && (
              <Tooltip title="Reject Request">
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => onRejectRequest(row)}
                  disabled={actionLoading}
                >
                  <CloseRounded fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        ),
      },
    ],
    [actionLoading, canApprove, canReject, onApproveRequest, onInspectRequest, onRejectRequest],
  );

  return (
    <Box sx={sx.sectionWrap}>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h6" sx={sx.sectionHeading}>
          Hospital Regularization Requests
        </Typography>
        <Typography variant="body2" sx={sx.sectionSubheading}>
          Review, approve, or reject attendance regularization requests from
          hospital workforce.
        </Typography>
      </Box>

      <Box sx={sx.subTabsWrap}>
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
        loading={loading}
        emptyTitle="No regularization requests found"
        emptyDescription="Attendance regularization requests submitted by hospital employees will appear here."
      />
    </Box>
  );
}

export default RegularizationRequestsTab;
