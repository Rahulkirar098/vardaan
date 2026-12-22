import { useMemo } from 'react';
import {
  Box,
  Chip,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  AddRounded,
  CheckCircleOutlineRounded,
  CloseRounded,
  EventBusyRounded,
  HighlightOffRounded,
  VisibilityRounded,
} from '@mui/icons-material';

import { colors, uiStyles } from '../../../../theme/tokens';
import { formatDate } from '../../../../utils/dateUtils';
import { leaveStyles as sx } from '../style';
import { getLeaveTypeMeta, LEAVE_TYPES } from './LeaveConstants';
import {
  AppButton,
  AppIconButton,
  AppSearchInput,
  AppSelect,
  AppText,
  DataTable,
  EmptyState,
  ErrorState,
  GlassCard,
  InitialsAvatar,
  StatusBadge,
} from '../../../../components/common';

export function LeaveRequestsTab({
  activeTab,
  leaves,
  totalLeaves,
  page,
  limit,
  search,
  typeFilter,
  tableLoading,
  error,
  currentUserId,
  canApply,
  canApprove,
  canReject,
  canManage,
  onSearchChange,
  onTypeFilterChange,
  onPageChange,
  onLimitChange,
  onRetry,
  onOpenApply,
  onInspectLeave,
  onApproveLeave,
  onRejectLeave,
  onCancelLeave,
}) {
  const columns = useMemo(() => {
    const baseCols = [];
    if (activeTab !== 'my') {
      baseCols.push({ key: 'employee', label: 'Employee' });
    }
    baseCols.push(
      { key: 'leaveType', label: 'Leave Type' },
      { key: 'from', label: 'From' },
      { key: 'to', label: 'To' },
      { key: 'days', label: 'Days' },
      { key: 'reason', label: 'Reason' },
      { key: 'status', label: 'Status' },
      { key: 'requested', label: 'Requested' },
    );
    return baseCols;
  }, [activeTab]);

  const renderLeaveCell = (row, column) => {
    switch (column.key) {
      case 'employee': {
        const emp = row.employeeId || {};
        const name = emp.firstName
          ? `${emp.firstName} ${emp.lastName}`
          : row.appliedBy?.name || 'Staff Employee';
        const isMe =
          String(row.appliedBy?._id || row.appliedBy) === String(currentUserId);
        return (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <InitialsAvatar name={name} size={34} src={emp.avatarUrl} />
            <Box sx={{ minWidth: 0 }}>
              <AppText
                variant="body2"
                sx={{ fontWeight: 700, color: colors.foreground }}
                noWrap
              >
                {name}
                {isMe && (
                  <Chip
                    label="You"
                    size="small"
                    sx={{
                      ml: 1,
                      height: 18,
                      fontSize: '0.65rem',
                      fontWeight: 700,
                    }}
                  />
                )}
              </AppText>
              <AppText
                variant="caption"
                sx={{ color: colors.secondaryText, display: 'block' }}
                noWrap
              >
                {emp.employeeId || '—'} • {emp.positionId?.name || emp.email || row.appliedBy?.email || 'Staff'}
              </AppText>
            </Box>
          </Stack>
        );
      }
      case 'leaveType': {
        const typeMeta = getLeaveTypeMeta(row.leaveType);
        return (
          <Chip
            label={typeMeta.label}
            size="small"
            sx={{
              fontWeight: 600,
              fontSize: '0.75rem',
              height: 24,
              backgroundColor: `${typeMeta.color}15`,
              color: typeMeta.color,
              border: `1px solid ${typeMeta.color}35`,
            }}
          />
        );
      }
      case 'from':
        return (
          <AppText variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
            {formatDate(row.startDate)}
          </AppText>
        );
      case 'to':
        return (
          <AppText variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
            {formatDate(row.endDate)}
          </AppText>
        );
      case 'days':
        return (
          <Box>
            <AppText variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
              {row.totalDays} {row.totalDays === 1 ? 'Day' : 'Days'}
            </AppText>
            {row.isHalfDay && (
              <Chip
                label={
                  row.halfDaySession === 'SECOND_HALF' ? '2nd Half' : '1st Half'
                }
                size="small"
                sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, mt: 0.25 }}
              />
            )}
          </Box>
        );
      case 'reason':
        return (
          <Tooltip title={row.reason || ''} arrow placement="top-start">
            <AppText variant="body2" sx={sx.reasonCell}>
              {row.reason || '—'}
            </AppText>
          </Tooltip>
        );
      case 'status':
        return <StatusBadge status={row.status} />;
      case 'requested':
        return (
          <AppText variant="caption" sx={{ color: colors.secondaryText }}>
            {formatDate(row.createdAt)}
          </AppText>
        );
      default:
        return null;
    }
  };

  const renderLeaveActions = (row) => {
    const isOwn =
      String(row.appliedBy?._id || row.appliedBy) === String(currentUserId);
    const isPending = String(row.status || '').toLowerCase() === 'pending';

    return (
      <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-start' }}>
        <Tooltip title="View Details">
          <AppIconButton size="small" onClick={() => onInspectLeave(row)}>
            <VisibilityRounded fontSize="small" />
          </AppIconButton>
        </Tooltip>

        {isPending && !isOwn && activeTab !== 'my' && canApprove && (
          <Tooltip title="Approve Request">
            <AppIconButton
              size="small"
              color="success"
              onClick={() => onApproveLeave(row)}
              sx={sx.iconActionSuccess}
            >
              <CheckCircleOutlineRounded fontSize="small" />
            </AppIconButton>
          </Tooltip>
        )}

        {isPending && !isOwn && activeTab !== 'my' && canReject && (
          <Tooltip title="Reject Request">
            <AppIconButton
              size="small"
              color="error"
              onClick={() => onRejectLeave(row)}
              sx={sx.iconActionDanger}
            >
              <HighlightOffRounded fontSize="small" />
            </AppIconButton>
          </Tooltip>
        )}

        {isPending && (isOwn || canManage || activeTab === 'my') && (
          <Tooltip title="Cancel Request">
            <AppIconButton
              size="small"
              color="warning"
              onClick={() => onCancelLeave(row)}
              sx={sx.iconActionWarning}
            >
              <CloseRounded fontSize="small" />
            </AppIconButton>
          </Tooltip>
        )}
      </Stack>
    );
  };

  return (
    <>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', md: 'center' }}
        spacing={2}
        sx={sx.filterBar}
      >
        <Box>
          <AppText variant="h6" sx={uiStyles.sectionHeading}>
            {activeTab === 'my' ? 'My Leave History' : 'Workforce Leave Requests'}
          </AppText>
          <AppText variant="body2" sx={uiStyles.sectionSubheading}>
            {activeTab === 'my'
              ? 'View your submitted leave applications and approval status.'
              : 'Review, approve, or reject leave requests from hospital staff.'}
          </AppText>
        </Box>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', sm: 'center' }}
        >
          <AppSearchInput
            size="small"
            placeholder={
              activeTab === 'my'
                ? 'Search leave reason or notes...'
                : 'Search by employee name or ID...'
            }
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={{ width: { xs: '100%', sm: 240 } }}
            endIcon={
              search ? (
                <AppIconButton size="small" onClick={() => onSearchChange('')}>
                  <CloseRounded fontSize="small" />
                </AppIconButton>
              ) : null
            }
          />

          <AppSelect
            size="small"
            value={typeFilter}
            onChange={(e) => onTypeFilterChange(e.target.value)}
            sx={{ width: { xs: '100%', sm: 190 } }}
            options={[
              { value: '', label: 'All Leave Types' },
              ...LEAVE_TYPES.map((t) => ({
                value: t.key,
                label: t.label,
              })),
            ]}
          />
        </Stack>
      </Stack>

      {error ? (
        <GlassCard sx={{ p: { xs: 3, sm: 4 } }}>
          <ErrorState message={error} onRetry={onRetry} />
        </GlassCard>
      ) : leaves.length === 0 && !tableLoading ? (
        <GlassCard sx={{ p: { xs: 3, sm: 4 } }}>
          <EmptyState
            icon={EventBusyRounded}
            title={
              activeTab === 'my'
                ? 'No Leave History Found'
                : 'No Leave Requests'
            }
            description={
              search || typeFilter
                ? 'No leave requests match your search or filter criteria.'
                : activeTab === 'my'
                  ? 'You have not submitted any leave requests yet.'
                  : 'There are no leave requests in this category.'
            }
            action={
              canApply && (
                <AppButton
                  variant="primary"
                  startIcon={<AddRounded />}
                  onClick={onOpenApply}
                  sx={{ mt: 1 }}
                >
                  Apply for Leave
                </AppButton>
              )
            }
          />
        </GlassCard>
      ) : (
        <DataTable
          columns={columns}
          rows={leaves}
          getRowKey={(row) => row._id}
          renderCell={renderLeaveCell}
          renderActions={renderLeaveActions}
          loading={tableLoading}
          pagination={{
            server: true,
            page,
            limit,
            pageSize: limit,
            total: totalLeaves,
            onPageChange,
            onRowsPerPageChange: onLimitChange,
          }}
        />
      )}
    </>
  );
}
