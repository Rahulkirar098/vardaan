import { useMemo, useState } from 'react';
import { Box, Paper, Stack, Tooltip } from '@mui/material';
import { AddRounded, VisibilityRounded } from '@mui/icons-material';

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
  AppSelect,
  AppText,
  DataTable,
  StatusBadge,
} from '../../../../components/common';

const MY_REG_STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const MONTH_OPTIONS = [
  { value: '', label: 'All Months' },
  ...MONTHS_LONG.map((label, idx) => ({ value: idx + 1, label })),
];

export function MyRegularizationTab({
  myRegularizations,
  loading,
  onOpenRequestModal,
  onCancelRequest,
  onInspectRequest,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [monthFilter, setMonthFilter] = useState('');
  const currentYear = new Date().getFullYear();
  const [yearFilter, setYearFilter] = useState(currentYear);

  const yearOptions = useMemo(() => {
    const base = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];
    return base
      .sort((a, b) => b - a)
      .map((y) => ({ value: y, label: String(y) }));
  }, [currentYear]);

  const filteredRegularizations = useMemo(() => {
    if (!Array.isArray(myRegularizations)) return [];
    return myRegularizations.filter((item) => {
      const upperStatus = String(item.status || '').toUpperCase();
      if (statusFilter !== 'ALL' && upperStatus !== statusFilter) {
        return false;
      }
      const itemDate =
        item.dateStr || (item.date ? getTodayDateStr(item.date) : '');
      if (monthFilter) {
        const prefix = `${yearFilter}-${String(monthFilter).padStart(2, '0')}`;
        if (!itemDate.startsWith(prefix)) return false;
      } else if (yearFilter && itemDate && !itemDate.startsWith(`${yearFilter}-`)) {
        return false;
      }
      return true;
    });
  }, [myRegularizations, statusFilter, monthFilter, yearFilter]);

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
                maxWidth: 220,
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
        key: 'reviewReason',
        label: 'Review Note',
        render: (row) => (
          <Tooltip title={row.reviewReason || ''} arrow placement="top">
            <AppText
              variant="caption"
              sx={{
                color: row.reviewReason
                  ? colors.secondaryText
                  : colors.mutedForeground,
                maxWidth: 180,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                display: 'block',
              }}
            >
              {row.reviewReason || '—'}
            </AppText>
          </Tooltip>
        ),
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
      <Stack direction="row" spacing={0.75} alignItems="center">
        {onInspectRequest ? (
          <Tooltip title="View Details">
            <AppIconButton size="small" onClick={() => onInspectRequest(row)}>
              <VisibilityRounded fontSize="small" />
            </AppIconButton>
          </Tooltip>
        ) : null}
        {isPending ? (
          <AppButton
            size="small"
            variant="outlined"
            color="danger"
            onClick={() => onCancelRequest(row)}
          >
            Cancel
          </AppButton>
        ) : !onInspectRequest ? (
          <AppText variant="caption" sx={{ color: colors.mutedForeground }}>
            —
          </AppText>
        ) : null}
      </Stack>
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

        <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
          <AppSelect
            size="small"
            label="Status"
            value={statusFilter}
            options={MY_REG_STATUS_OPTIONS}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ width: 150 }}
          />
          <AppSelect
            size="small"
            label="Month"
            value={monthFilter}
            options={MONTH_OPTIONS}
            onChange={(e) =>
              setMonthFilter(e.target.value === '' ? '' : Number(e.target.value))
            }
            sx={{ width: 140 }}
          />
          <AppSelect
            size="small"
            label="Year"
            value={yearFilter}
            options={yearOptions}
            onChange={(e) => setYearFilter(Number(e.target.value))}
            sx={{ width: 105 }}
          />
          <AppButton
            variant="primary"
            startIcon={<AddRounded />}
            onClick={onOpenRequestModal}
          >
            Request Regularization
          </AppButton>
        </Stack>
      </Paper>

      <DataTable
        columns={regularizationColumns}
        rows={filteredRegularizations}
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
