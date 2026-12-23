import { useMemo, useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Stack,
} from '@mui/material';
import {
  EditCalendarRounded,
  HighlightOffRounded,
  VisibilityRounded,
} from '@mui/icons-material';

import { createRegularization, normalizeApiError } from '../../../services/api';
import {
  formatDate,
  formatDateTime,
  formatDuration,
  formatTime12h as formatTime,
  getTodayDateStr,
} from '../../../utils/date';
import { colors } from '../../../theme/tokens';
import { attendanceStyles as sx } from './styles';
import {
  AppAlert,
  AppButton,
  AppCheckbox,
  AppDatePicker,
  AppInput,
  AppSelect,
  AppText,
  AppTimePicker,
  ConfirmDialog,
  Modal,
  StatusBadge,
} from '../../../components/common';

const REQUESTED_STATUS_OPTIONS = [
  { value: 'PRESENT', label: 'Present' },
  { value: 'HALF_DAY', label: 'Half Day' },
];

function RequestRegularizationModalContent({
  open,
  onClose,
  onSuccess,
  initialDate,
}) {
  const todayStr = useMemo(() => getTodayDateStr(), []);
  const clampedInitialDate =
    initialDate && initialDate <= todayStr ? initialDate : todayStr;
  const [date, setDate] = useState(() => clampedInitialDate);
  const [requestedStatus, setRequestedStatus] = useState('PRESENT');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [isOvernightShift, setIsOvernightShift] = useState(false);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }

    if (!date) {
      setError('Attendance date is required.');
      return;
    }

    if (!requestedStatus) {
      setError('Attendance status is required.');
      return;
    }

    if (!reason.trim()) {
      setError('Please provide a reason for the regularization request.');
      return;
    }

    if (checkIn && checkOut && !isOvernightShift && checkOut <= checkIn) {
      setError(
        'Check-out time must be after check-in time unless "Overnight shift" is selected.',
      );
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await createRegularization({
        date,
        requestedStatus,
        requestedCheckIn: checkIn || null,
        requestedCheckOut: checkOut || null,
        isOvernightShift,
        reason: reason.trim(),
      });

      onSuccess?.(res?.message);
      onClose();
    } catch (err) {
      const msg =
        normalizeApiError(err).message ||
        'Failed to submit regularization request. Please try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Request Regularization"
      description="Request correction for attendance that was missing or incorrect."
      startIcon={EditCalendarRounded}
      submitLabel="Submit Request"
      cancelLabel="Cancel"
      submitting={submitting}
      onSubmit={handleSubmit}
      maxWidth="sm"
    >
      <Stack spacing={2.5} sx={{ mt: 1 }}>
        {error && (
          <AppAlert
            severity="error"
            onClose={() => setError('')}
            sx={{ borderRadius: '10px' }}
          >
            {error}
          </AppAlert>
        )}

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <AppDatePicker
              label="Date"
              fullWidth
              required
              slotProps={{ htmlInput: { max: todayStr } }}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <AppSelect
              label="Attendance Status"
              name="requestedStatus"
              value={requestedStatus}
              options={REQUESTED_STATUS_OPTIONS}
              onChange={(e) => setRequestedStatus(e.target.value)}
              required
            />
          </Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <AppTimePicker
              label="Check In (Start Time)"
              placeholder="Select start time"
              value={checkIn}
              onChange={(nextTime) => setCheckIn(nextTime)}
              helperText="Optional check-in time"
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <AppTimePicker
              label="Check Out (End Time)"
              placeholder="Select end time"
              value={checkOut}
              onChange={(nextTime) => setCheckOut(nextTime)}
              helperText="Optional check-out time"
            />
          </Grid>
        </Grid>

        <AppCheckbox
          label="Overnight shift (check-out is on the next day)"
          checked={isOvernightShift}
          onChange={(e) => setIsOvernightShift(e.target.checked)}
        />

        <AppInput
          label="Reason"
          multiline
          rows={3}
          fullWidth
          required
          placeholder="Explain why regularization is needed..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          helperText="Detailed explanation for review"
        />
      </Stack>
    </Modal>
  );
}

export function RequestRegularizationModal(props) {
  if (!props.open) return null;
  return (
    <RequestRegularizationModalContent
      key={props.initialDate || 'today'}
      {...props}
    />
  );
}

export function ApproveRegularizationModal({
  request,
  submitting,
  onConfirm,
  onClose,
}) {
  const emp = request?.employeeId || {};
  const empName = emp.firstName
    ? `${emp.firstName} ${emp.lastName}`
    : 'Staff Employee';

  return (
    <ConfirmDialog
      open={Boolean(request)}
      title="Approve Regularization Request"
      message={`Approve ${empName}'s regularization request for ${formatDate(request?.dateStr || request?.date)}? This updates their attendance record.`}
      confirmLabel="Approve Request"
      submitting={submitting}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
}

export function CancelRegularizationModal({
  request,
  submitting,
  onConfirm,
  onClose,
}) {
  return (
    <ConfirmDialog
      open={Boolean(request)}
      title="Cancel Regularization Request"
      message="Are you sure you want to cancel this regularization request?"
      confirmLabel="Cancel Request"
      confirmColor="error"
      danger={true}
      submitting={submitting}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
}

export function RegularizationDetailsModal({
  request,
  canApprove,
  canReject,
  onClose,
  onApprove,
  onRequestReject,
}) {
  return (
    <Modal
      open={Boolean(request)}
      onClose={onClose}
      title="Regularization Request Details"
      description="Inspect complete details of the regularization request."
      startIcon={VisibilityRounded}
      disableSubmit={true}
    >
      {request && (
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <Box sx={sx.modalInfoPanel}>
            <AppText
              variant="caption"
              sx={{
                color: colors.secondaryText,
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              Employee Information
            </AppText>
            <AppText
              variant="body1"
              sx={{ fontWeight: 700, color: colors.foreground, mt: 0.5 }}
            >
              {request.employeeId?.firstName
                ? `${request.employeeId.firstName} ${request.employeeId.lastName}`
                : 'Staff Employee'}
            </AppText>
            <AppText variant="body2" sx={{ color: colors.secondaryText }}>
              ID: {request.employeeId?.employeeId || '—'} • Position:{' '}
              {request.employeeId?.positionId?.name || 'Staff'}
            </AppText>
            {request.employeeId?.email && (
              <AppText
                variant="caption"
                sx={{ color: colors.mutedForeground, display: 'block' }}
              >
                {request.employeeId.email}
              </AppText>
            )}
          </Box>

          <Box sx={sx.modalGridTwoCol}>
            <Box>
              <AppText
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Attendance Date
              </AppText>
              <AppText
                variant="body2"
                sx={{ fontWeight: 700, color: colors.foreground }}
              >
                {formatDate(request.dateStr || request.date)}
              </AppText>
            </Box>

            <Box>
              <AppText
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Request Status
              </AppText>
              <Box sx={{ mt: 0.25 }}>
                <StatusBadge status={request.status} />
              </Box>
            </Box>

            <Box>
              <AppText
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Requested Status
              </AppText>
              <Box sx={{ mt: 0.25 }}>
                <StatusBadge status={request.requestedStatus} />
              </Box>
            </Box>

            <Box>
              <AppText
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Submitted At
              </AppText>
              <AppText variant="body2" sx={{ color: colors.foreground }}>
                {formatDateTime(request.submittedAt || request.createdAt)}
              </AppText>
            </Box>

            <Box>
              <AppText
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Requested Check In
              </AppText>
              <AppText
                variant="body2"
                sx={{ fontWeight: 700, color: colors.foreground }}
              >
                {formatTime(request.requestedCheckIn)}
              </AppText>
            </Box>

            <Box>
              <AppText
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Requested Check Out
              </AppText>
              <AppText
                variant="body2"
                sx={{ fontWeight: 700, color: colors.foreground }}
              >
                {formatTime(request.requestedCheckOut)}
              </AppText>
            </Box>
          </Box>

          <Box>
            <AppText
              variant="caption"
              sx={{
                color: colors.secondaryText,
                fontWeight: 600,
                display: 'block',
                mb: 0.5,
              }}
            >
              Current Attendance Record
            </AppText>
            {request.attendanceId ? (
              <Paper variant="outlined" sx={sx.modalSubBox}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <AppText variant="body2" sx={{ fontWeight: 600 }}>
                    Status:
                  </AppText>
                  <StatusBadge status={request.attendanceId.status} />
                </Stack>
                <AppText
                  variant="caption"
                  sx={{
                    color: colors.secondaryText,
                    display: 'block',
                    mt: 0.5,
                  }}
                >
                  Check In: {formatTime(request.attendanceId.checkIn)} • Check
                  Out: {formatTime(request.attendanceId.checkOut)}
                  {typeof request.attendanceId.workingMinutes === 'number'
                    ? ` • Duration: ${formatDuration(request.attendanceId.workingMinutes)}`
                    : ''}
                </AppText>
              </Paper>
            ) : (
              <AppText
                variant="body2"
                sx={{ color: colors.mutedForeground, fontStyle: 'italic' }}
              >
                No attendance record (Attendance missing for this date)
              </AppText>
            )}
          </Box>

          <Box>
            <AppText
              variant="caption"
              sx={{
                color: colors.secondaryText,
                fontWeight: 600,
                display: 'block',
                mb: 0.5,
              }}
            >
              Employee Reason
            </AppText>
            <Paper variant="outlined" sx={sx.modalSubBox}>
              <AppText variant="body2" sx={{ color: colors.foreground }}>
                {request.reason || 'No reason provided.'}
              </AppText>
            </Paper>
          </Box>

          {request.reviewReason && (
            <Box>
              <AppText
                variant="caption"
                sx={{
                  color: colors.status.danger.main,
                  fontWeight: 600,
                  display: 'block',
                  mb: 0.5,
                }}
              >
                Rejection Reason
              </AppText>
              <Paper variant="outlined" sx={sx.modalRejectionBox}>
                <AppText
                  variant="body2"
                  sx={{ color: colors.status.danger.text }}
                >
                  {request.reviewReason}
                </AppText>
              </Paper>
            </Box>
          )}

          {(request.reviewedAt || request.cancelledAt) && (
            <Paper variant="outlined" sx={sx.modalSubBox}>
              {request.reviewedAt && (
                <AppText variant="caption" sx={{ color: colors.secondaryText, display: 'block' }}>
                  Reviewed{request.reviewedBy?.name ? ` by ${request.reviewedBy.name}` : ''} on{' '}
                  {formatDateTime(request.reviewedAt)}
                </AppText>
              )}
              {request.cancelledAt && (
                <AppText variant="caption" sx={{ color: colors.secondaryText, display: 'block' }}>
                  Cancelled on {formatDateTime(request.cancelledAt)}
                </AppText>
              )}
            </Paper>
          )}

          {String(request.status || '').toUpperCase() === 'PENDING' && (
            <Stack
              direction="row"
              spacing={1.5}
              justifyContent="flex-end"
              sx={{ pt: 1 }}
            >
              {canReject && (
                <AppButton
                  variant="outlined"
                  color="danger"
                  size="small"
                  onClick={() => {
                    const target = request;
                    onClose();
                    onRequestReject(target);
                  }}
                >
                  Reject
                </AppButton>
              )}
              {canApprove && (
                <AppButton
                  variant="primary"
                  size="small"
                  onClick={() => {
                    const target = request;
                    onClose();
                    onApprove(target);
                  }}
                >
                  Approve
                </AppButton>
              )}
            </Stack>
          )}
        </Stack>
      )}
    </Modal>
  );
}

export function RejectRegularizationModal({
  request,
  rejectReason,
  onChangeReason,
  submitting,
  onConfirm,
  onClose,
}) {
  const emp = request?.employeeId || {};
  const empName = emp.firstName
    ? `${emp.firstName} ${emp.lastName}`
    : 'Staff Employee';

  return (
    <Modal
      open={Boolean(request)}
      onClose={onClose}
      title="Reject Regularization Request"
      description="Specify an optional reason for rejecting this regularization request."
      startIcon={HighlightOffRounded}
      submitLabel="Reject Request"
      submittingLabel="Rejecting..."
      cancelLabel="Cancel"
      submitting={submitting}
      onSubmit={onConfirm}
      maxWidth="sm"
    >
      <Stack spacing={2} sx={{ mt: 1 }}>
        <Box sx={sx.modalInfoPanel}>
          <AppText variant="caption" sx={{ color: colors.secondaryText }}>
            Employee Regularization Request
          </AppText>
          <AppText variant="subtitle2" sx={{ fontWeight: 700, color: colors.foreground }}>
            {empName}
          </AppText>
          <AppText variant="body2" sx={{ color: colors.secondaryText }}>
            Date: {formatDate(request?.dateStr || request?.date)}
          </AppText>
        </Box>

        <AppInput
          label="Rejection Reason"
          fullWidth
          size="small"
          multiline
          rows={3}
          placeholder="Reason for rejection (optional)"
          value={rejectReason}
          onChange={(e) => onChangeReason(e.target.value)}
        />
      </Stack>
    </Modal>
  );
}
