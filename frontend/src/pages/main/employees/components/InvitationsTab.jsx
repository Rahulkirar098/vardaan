import { Box, Stack, Tooltip } from '@mui/material';
import {
  CloseRounded,
  EmailRounded,
  ReplayRounded,
} from '@mui/icons-material';

import { employeeStyles as sx } from '../styles';
import {
  formatEmployeeDate,
  getEffectiveInvitationStatus,
  INVITATION_STATUS_FILTER_OPTIONS,
} from './EmployeeConstants';
import {
  AppIconButton,
  AppSearchInput,
  AppSelect,
  AppText,
  DataTable,
  StatusBadge,
} from '../../../../components/common';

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
  search = '',
  tableLoading,
  hasCreate,
  resendTarget,
  resending,
  cancelTarget,
  cancelling,
  onSearchChange,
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
          <AppText variant="body2" fontWeight={600} sx={sx.nowrapText}>
            {fullName}
          </AppText>
        );
      case 'email':
        return (
          <AppText variant="body2" sx={sx.nowrapText}>
            {inv.email}
          </AppText>
        );
      case 'position':
        return (
          <AppText variant="body2" sx={sx.nowrapText}>
            {inv.positionId?.name || '—'}
          </AppText>
        );
      case 'invitedDate':
        return (
          <AppText variant="body2" sx={sx.nowrapText}>
            {inv.createdAt ? formatEmployeeDate(inv.createdAt) : '—'}
          </AppText>
        );
      case 'expires':
        return (
          <AppText variant="body2" sx={sx.nowrapText}>
            {inv.expiresAt ? formatEmployeeDate(inv.expiresAt) : '—'}
          </AppText>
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
            <AppIconButton
              size="small"
              color="primary"
              disabled={!canResend || isBusy || resending || cancelling}
              onClick={(e) => {
                e.stopPropagation();
                onResend(inv);
              }}
            >
              <ReplayRounded fontSize="small" />
            </AppIconButton>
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
            <AppIconButton
              size="small"
              color="error"
              disabled={!canCancel || isBusy || resending || cancelling}
              onClick={(e) => {
                e.stopPropagation();
                onCancel(inv);
              }}
            >
              <CloseRounded fontSize="small" />
            </AppIconButton>
          </span>
        </Tooltip>
      </Box>
    );
  };

  const toolbarNode = (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.25}
      alignItems={{ xs: 'stretch', sm: 'center' }}
      justifyContent="space-between"
    >
      {onSearchChange ? (
        <AppSearchInput
          size="small"
          placeholder="Search invitations by name, email..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          sx={{ flex: 1 }}
        />
      ) : null}
      <AppSelect
        size="small"
        label="Invitation Filter"
        value={invitationStatusFilter}
        onChange={(e) => onInvitationStatusFilterChange(e.target.value)}
        options={INVITATION_STATUS_FILTER_OPTIONS}
        sx={sx.invitationFilterSelect}
      />
    </Stack>
  );

  return (
    <>
      <Box sx={{ mb: 1.5 }}>
        <AppText variant="body2" color="text.secondary" fontWeight={500}>
          {invitationStatusFilter === 'pending'
            ? `Showing ${invitations.length} pending employee invitation${invitations.length !== 1 ? 's' : ''}`
            : `Showing ${invitations.length} invitation${invitations.length !== 1 ? 's' : ''}`}
        </AppText>
      </Box>

      <DataTable
        columns={INVITATION_COLUMNS}
        rows={invitations}
        getRowKey={(inv) => inv._id}
        renderCell={renderInvitationCell}
        renderActions={renderInvitationActions}
        toolbar={toolbarNode}
        loading={tableLoading}
        emptyIcon={EmailRounded}
        emptyTitle="No invitations found"
        emptyDescription={
          search
            ? 'No invitations match your search criteria.'
            : invitationStatusFilter === 'pending'
              ? 'There are currently no pending employee invitations.'
              : `No invitations found for status "${invitationStatusFilter}".`
        }
        emptyActionLabel={hasCreate ? 'Invite Employee' : undefined}
        onEmptyAction={hasCreate ? onOpenInvite : undefined}
      />
    </>
  );
}
