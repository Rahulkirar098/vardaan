import { useMemo } from 'react';
import { Box, Paper, Tooltip } from '@mui/material';
import { AddRounded } from '@mui/icons-material';

import {
  formatDate,
  formatDateTime,
  formatTime12h as formatTime,
} from '../../../../utils/dateUtils';
import { colors } from '../../../../theme/tokens';
import { attendanceStyles as sx } from '../style';
import {
  AppButton,
  AppText,
  DataTable,
  StatusBadge,
} from '../../../../components/common';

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
                maxWidth: 240,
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
      <AppText variant="caption" sx={{ color: colors.mutedForeground }}>
        —
      </AppText>
    );
  };

  return (
    <Box sx={sx.sectionWrap}>
      <Paper variant="outlined" sx={sx.regularizationHeaderCard}>
        <Box>
          <AppText variant="h6" sx={sx.cardTitle}>
            Regularization
          </AppText>
          <AppText variant="body2" sx={sx.sectionSubheading}>
            Request correction for attendance that was missing or incorrect.
          </AppText>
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
        renderActions={renderActions}
        loading={loading}
        emptyTitle="No regularization requests yet"
        emptyDescription="Submit a request if your attendance was missing or incorrectly marked."
      />
    </Box>
  );
}

export default MyRegularizationTab;
