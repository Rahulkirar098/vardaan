import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import {
  CloseRounded,
  EmailRounded,
  ReplayRounded,
} from '@mui/icons-material';
import { AppSelect } from '../../../../components/common';
import { DataTable } from '../../../../components/common';
import { EmptyState } from '../../../../components/common';
import { GlassCard } from '../../../../components/common';
import { StatusBadge } from '../../../../components/common';
import { employeeStyles as sx } from '../style';
import {
  formatEmployeeDate,
  getEffectiveInvitationStatus,
  INVITATION_STATUS_FILTER_OPTIONS,
} from './EmployeeConstants';

const INVITATION_COLUMNS = [
  { key: 'name', label: 'NAME', minWidth: 160 },
  { key: 'email', label: 'EMAIL', minWidth: 200 },
  { key: 'position', label: 'POSITION', minWidth: 140 },
  { key: 'invitedDate', label: 'INVITED DATE', minWidth: 120 },
  { key: 'expires', label: 'EXPIRES', minWidth: 120 },
  { key: 'status', label: 'STATUS', minWidth: 110 },
];

const getResendTooltip = (effectiveStatus) => {
  if (effectiveStatus === 'pending') return 'Resend invitation';
  if (effectiveStatus === 'expired') return 'Resend expired invitation';
  if (effectiveStatus === 'accepted') {
    return 'Accepted invitations cannot be resent';
  }
  if (effectiveStatus === 'cancelled') {
    return 'Cancelled invitations cannot be resent';
  }
  return 'Only pending or expired invitations can be resent';
};

export function InvitationsTab({
  invitations,
  invitationStatusFilter,
  tableLoading,
  hasCreate,
  resendTarget,
  resending,
  cancelTarget,
  cancelling,
  onInvitationStatusFilterChange,
  onOpenInvite,
  onResend,
  onCancel,
}) {
  const renderInvitationCell = (inv, column) => {
    const effectiveStatus = getEffectiveInvitationStatus(inv);
    const fullName = `${inv.firstName} ${inv.lastName || ''}`.trim();

    switch (column.key) {
      case 'name':
        return (
          <Typography variant="body2" fontWeight={600} sx={sx.nowrapText}>
            {fullName}
          </Typography>
        );
      case 'email':
        return (
          <Typography variant="body2" sx={sx.nowrapText}>
            {inv.email}
          </Typography>
        );
      case 'position':
        return (
          <Typography variant="body2" sx={sx.nowrapText}>
            {inv.positionId?.name || '—'}
          </Typography>
        );
      case 'invitedDate':
        return (
          <Typography variant="body2" sx={sx.nowrapText}>
            {inv.createdAt ? formatEmployeeDate(inv.createdAt) : '—'}
          </Typography>
        );
      case 'expires':
        return (
          <Typography variant="body2" sx={sx.nowrapText}>
            {inv.expiresAt ? formatEmployeeDate(inv.expiresAt) : '—'}
          </Typography>
        );
      case 'status':
        return <StatusBadge status={effectiveStatus} />;
      default:
        return null;
    }
  };

  const renderInvitationActions = (inv) => {
    const effectiveStatus = getEffectiveInvitationStatus(inv);
    const canResend =
      effectiveStatus === 'pending' || effectiveStatus === 'expired';
    const canCancel = effectiveStatus === 'pending';
    if (!hasCreate) return null;

    const isBusy =
      (resendTarget?._id === inv._id && resending) ||
      (cancelTarget?._id === inv._id && cancelling);

    return (
      <Box sx={sx.actionsRow}>
        <Tooltip title={getResendTooltip(effectiveStatus)}>
          <span>
            <IconButton
              size="small"
              color="primary"
              disabled={!canResend || isBusy || resending || cancelling}
              onClick={(e) => {
                e.stopPropagation();
                onResend(inv);
              }}
            >
              <ReplayRounded fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip
          title={
            canCancel
              ? 'Cancel Invitation'
              : 'Only pending invitations can be cancelled'
          }
        >
          <span>
            <IconButton
              size="small"
              color="error"
              disabled={!canCancel || isBusy || resending || cancelling}
              onClick={(e) => {
                e.stopPropagation();
                onCancel(inv);
              }}
            >
              <CloseRounded fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      </Box>
    );
  };

  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
        sx={sx.filterRow}
      >
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          {invitationStatusFilter === 'pending'
            ? `Showing ${invitations.length} pending employee invitation${invitations.length !== 1 ? 's' : ''}`
            : `Showing ${invitations.length} invitation${invitations.length !== 1 ? 's' : ''}`}
        </Typography>

        <AppSelect
          size="small"
          label="Invitation Filter"
          value={invitationStatusFilter}
          onChange={(e) => onInvitationStatusFilterChange(e.target.value)}
          options={INVITATION_STATUS_FILTER_OPTIONS}
          sx={sx.invitationFilterSelect}
        />
      </Stack>

      {invitations.length === 0 ? (
        <GlassCard sx={{ p: { xs: 3, sm: 4 } }}>
          <EmptyState
            title="No invitations found"
            description={
              invitationStatusFilter === 'pending'
                ? 'There are currently no pending employee invitations.'
                : `No invitations found for status "${invitationStatusFilter}".`
            }
            icon={EmailRounded}
            actionLabel={hasCreate ? 'Invite Employee' : undefined}
            onAction={hasCreate ? onOpenInvite : undefined}
          />
        </GlassCard>
      ) : (
        <DataTable
          columns={INVITATION_COLUMNS}
          rows={invitations}
          getRowKey={(inv) => inv._id}
          renderCell={renderInvitationCell}
          renderActions={renderInvitationActions}
          loading={tableLoading}
        />
      )}
    </>
  );
}
