import { useMemo } from 'react';
import {
  Box,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  AddRounded,
  CheckCircleOutlineRounded,
  CloseRounded,
  EventBusyRounded,
  HighlightOffRounded,
  SearchRounded,
  VisibilityRounded,
} from '@mui/icons-material';
import { AppButton, AppInput, AppSelect } from '../../../../components/common';
import DataTable from '../../../../components/DataTable';
import EmptyState from '../../../../components/EmptyState';
import ErrorState from '../../../../components/ErrorState';
import GlassCard from '../../../../components/GlassCard';
import InitialsAvatar from '../../../../components/InitialsAvatar';
import StatusBadge from '../../../../components/StatusBadge';
import { colors, uiStyles } from '../../../../theme/tokens';
import { formatDate } from '../../../../utils/dateUtils';
import { leaveStyles as sx } from '../style';
import { getLeaveTypeMeta, LEAVE_TYPES } from './LeaveConstants';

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
              <Typography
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
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: colors.secondaryText, display: 'block' }}
                noWrap
              >
                {emp.employeeId || '—'} • {emp.positionId?.name || emp.email || row.appliedBy?.email || 'Staff'}
              </Typography>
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
          <Typography variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
            {formatDate(row.startDate)}
          </Typography>
        );
      case 'to':
        return (
          <Typography variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
            {formatDate(row.endDate)}
          </Typography>
        );
      case 'days':
        return (
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
              {row.totalDays} {row.totalDays === 1 ? 'Day' : 'Days'}
            </Typography>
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
            <Typography variant="body2" sx={sx.reasonCell}>
              {row.reason || '—'}
            </Typography>
          </Tooltip>
        );
      case 'status':
        return <StatusBadge status={row.status} />;
      case 'requested':
        return (
          <Typography variant="caption" sx={{ color: colors.secondaryText }}>
            {formatDate(row.createdAt)}
          </Typography>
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
      <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
        <Tooltip title="View Details">
          <IconButton size="small" onClick={() => onInspectLeave(row)}>
            <VisibilityRounded fontSize="small" />
          </IconButton>
        </Tooltip>

        {isPending && !isOwn && activeTab !== 'my' && canApprove && (
          <Tooltip title="Approve Request">
            <IconButton
              size="small"
              color="success"
              onClick={() => onApproveLeave(row)}
              sx={sx.iconActionSuccess}
            >
              <CheckCircleOutlineRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        )}

        {isPending && !isOwn && activeTab !== 'my' && canReject && (
          <Tooltip title="Reject Request">
            <IconButton
              size="small"
              color="error"
              onClick={() => onRejectLeave(row)}
              sx={sx.iconActionDanger}
            >
              <HighlightOffRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        )}

        {isPending && (isOwn || canManage || activeTab === 'my') && (
          <Tooltip title="Cancel Request">
            <IconButton
              size="small"
              color="warning"
              onClick={() => onCancelLeave(row)}
              sx={sx.iconActionWarning}
            >
              <CloseRounded fontSize="small" />
            </IconButton>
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
          <Typography variant="h6" sx={uiStyles.sectionHeading}>
            {activeTab === 'my' ? 'My Leave History' : 'Workforce Leave Requests'}
          </Typography>
          <Typography variant="body2" sx={uiStyles.sectionSubheading}>
            {activeTab === 'my'
              ? 'View your submitted leave applications and approval status.'
              : 'Review, approve, or reject leave requests from hospital staff.'}
          </Typography>
        </Box>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', sm: 'center' }}
        >
          <AppInput
            size="small"
            placeholder={
              activeTab === 'my'
                ? 'Search leave reason or notes...'
                : 'Search by employee name or ID...'
            }
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={{ width: { xs: '100%', sm: 240 } }}
            startIcon={<SearchRounded fontSize="small" />}
            endIcon={
              search ? (
                <IconButton size="small" onClick={() => onSearchChange('')}>
                  <CloseRounded fontSize="small" />
                </IconButton>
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
