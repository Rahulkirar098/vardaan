import { useMemo } from 'react';
import { Box, Paper, Tooltip, Typography } from '@mui/material';
import { AddRounded } from '@mui/icons-material';
import { AppButton } from '../../../../components/common';
import DataTable from '../../../../components/DataTable';
import StatusBadge from '../../../../components/StatusBadge';
import {
  formatDate,
  formatDateTime,
  formatTime12h as formatTime,
} from '../../../../utils/dateUtils';
import { colors } from '../../../../theme/tokens';
import { attendanceStyles as sx } from '../style';

export function MyRegularizationTab({
  myRegularizations,
  loading,
  onOpenRequestModal,
  onCancelRequest,
}) {
  const regularizationColumns = useMemo(
    () => [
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
                maxWidth: 240,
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
        render: (row) => {
          if (row.status === 'PENDING') {
            return (
              <AppButton
                size="small"
                variant="outlined"
                color="danger"
                onClick={() => onCancelRequest(row)}
              >
                Cancel
              </AppButton>
            );
          }
          return (
            <Typography variant="caption" sx={{ color: colors.mutedForeground }}>
              —
            </Typography>
          );
        },
      },
    ],
    [onCancelRequest],
  );

  return (
    <Box sx={sx.sectionWrap}>
      <Paper variant="outlined" sx={sx.regularizationHeaderCard}>
        <Box>
          <Typography variant="h6" sx={sx.cardTitle}>
            Regularization
          </Typography>
          <Typography variant="body2" sx={sx.sectionSubheading}>
            Request correction for attendance that was missing or incorrect.
          </Typography>
        </Box>

        <AppButton
          variant="primary"
          startIcon={<AddRounded />}
          onClick={onOpenRequestModal}
        >
          Request Regularization
        </AppButton>
      </Paper>

      <DataTable
        columns={regularizationColumns}
        rows={myRegularizations}
        getRowKey={(row) => row._id}
        renderCell={(row, column) =>
          typeof column.render === 'function'
            ? column.render(row)
            : row?.[column.key]
        }
        loading={loading}
        emptyTitle="No regularization requests yet"
        emptyDescription="Submit a request if your attendance was missing or incorrectly marked."
      />
    </Box>
  );
}

export default MyRegularizationTab;
