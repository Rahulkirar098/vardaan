import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import {
  EditCalendarRounded,
  HighlightOffRounded,
  VisibilityRounded,
} from '@mui/icons-material';
import Modal from '../../../components/Modal';
import ConfirmDialog from '../../../components/ConfirmDialog';
import StatusBadge from '../../../components/StatusBadge';
import { AppButton, AppInput, AppSelect, AppTimePicker } from '../../../components/common';
import attendanceService from '../../../services/attendance.service';
import {
  formatDate,
  formatDateTime,
  formatTime12h as formatTime,
  getTodayDateStr,
} from '../../../utils/dateUtils';
import { colors } from '../../../theme/tokens';
import { attendanceStyles as sx } from './style';

const REQUESTED_STATUS_OPTIONS = [
  { value: 'PRESENT', label: 'Present' },
  { value: 'HALF_DAY', label: 'Half Day' },
];

export function RequestRegularizationModal({
  open,
  onClose,
  onSuccess,
  initialDate,
}) {
  const todayStr = useMemo(() => getTodayDateStr(), []);
  const [date, setDate] = useState('');
  const [requestedStatus, setRequestedStatus] = useState('PRESENT');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setDate(initialDate || todayStr);
      setRequestedStatus('PRESENT');
      setCheckIn('');
      setCheckOut('');
      setReason('');
      setError('');
      setSubmitting(false);
    }
  }, [open, initialDate, todayStr]);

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

    if (checkIn && checkOut && checkOut <= checkIn) {
      setError('Check-out time cannot be before or equal to check-in time.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await attendanceService.createRegularization({
        date,
        requestedStatus,
        requestedCheckIn: checkIn ? `${date}T${checkIn}:00` : null,
        requestedCheckOut: checkOut ? `${date}T${checkOut}:00` : null,
        reason: reason.trim(),
      });

      onSuccess?.(res?.message);
      onClose();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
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
          <Alert
            severity="error"
            onClose={() => setError('')}
            sx={{ borderRadius: '10px' }}
          >
            {error}
          </Alert>
        )}

        <Grid container spacing={2}>
          <Grid xs={12} sm={6}>
            <AppInput
              label="Date"
              type="date"
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
              slotProps={{ htmlInput: { max: todayStr } }}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Grid>

          <Grid xs={12} sm={6}>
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
          <Grid xs={12} sm={6}>
            <AppTimePicker
              label="Check In (Start Time)"
              placeholder="Select start time"
              value={checkIn}
              onChange={(nextTime) => setCheckIn(nextTime)}
              helperText="Optional check-in time"
            />
          </Grid>

          <Grid xs={12} sm={6}>
            <AppTimePicker
              label="Check Out (End Time)"
              placeholder="Select end time"
              value={checkOut}
              onChange={(nextTime) => setCheckOut(nextTime)}
              helperText="Optional check-out time"
            />
          </Grid>
        </Grid>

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
            <Typography
              variant="caption"
              sx={{
                color: colors.secondaryText,
                fontWeight: 700,
                textTransform: 'uppercase',
              }}
            >
              Employee Information
            </Typography>
            <Typography
              variant="body1"
              sx={{ fontWeight: 700, color: colors.foreground, mt: 0.5 }}
            >
              {request.employeeId?.firstName
                ? `${request.employeeId.firstName} ${request.employeeId.lastName}`
                : 'Staff Employee'}
            </Typography>
            <Typography variant="body2" sx={{ color: colors.secondaryText }}>
              ID: {request.employeeId?.employeeId || '—'} • Position:{' '}
              {request.employeeId?.positionId?.name || 'Staff'}
            </Typography>
            {request.employeeId?.email && (
              <Typography
                variant="caption"
                sx={{ color: colors.mutedForeground, display: 'block' }}
              >
                {request.employeeId.email}
              </Typography>
            )}
          </Box>

          <Box sx={sx.modalGridTwoCol}>
            <Box>
              <Typography
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Attendance Date
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, color: colors.foreground }}
              >
                {formatDate(request.dateStr || request.date)}
              </Typography>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Request Status
              </Typography>
              <Box sx={{ mt: 0.25 }}>
                <StatusBadge status={request.status} />
              </Box>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Requested Status
              </Typography>
              <Box sx={{ mt: 0.25 }}>
                <StatusBadge status={request.requestedStatus} />
              </Box>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Submitted At
              </Typography>
              <Typography variant="body2" sx={{ color: colors.foreground }}>
                {formatDateTime(request.submittedAt || request.createdAt)}
              </Typography>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Requested Check In
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, color: colors.foreground }}
              >
                {formatTime(request.requestedCheckIn)}
              </Typography>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 600 }}
              >
                Requested Check Out
              </Typography>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, color: colors.foreground }}
              >
                {formatTime(request.requestedCheckOut)}
              </Typography>
            </Box>
          </Box>

          <Box>
            <Typography
              variant="caption"
              sx={{
                color: colors.secondaryText,
                fontWeight: 600,
                display: 'block',
                mb: 0.5,
              }}
            >
              Current Attendance Record
            </Typography>
            {request.attendanceId ? (
              <Paper variant="outlined" sx={sx.modalSubBox}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Status: <StatusBadge status={request.attendanceId.status} />
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: colors.secondaryText,
                    display: 'block',
                    mt: 0.5,
                  }}
                >
                  Check In: {formatTime(request.attendanceId.checkIn)} • Check
                  Out: {formatTime(request.attendanceId.checkOut)}
                </Typography>
              </Paper>
            ) : (
              <Typography
                variant="body2"
                sx={{ color: colors.mutedForeground, fontStyle: 'italic' }}
              >
                No attendance record (Attendance missing for this date)
              </Typography>
            )}
          </Box>

          <Box>
            <Typography
              variant="caption"
              sx={{
                color: colors.secondaryText,
                fontWeight: 600,
                display: 'block',
                mb: 0.5,
              }}
            >
              Employee Reason
            </Typography>
            <Paper variant="outlined" sx={sx.modalSubBox}>
              <Typography variant="body2" sx={{ color: colors.foreground }}>
                {request.reason || 'No reason provided.'}
              </Typography>
            </Paper>
          </Box>

          {request.reviewReason && (
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: colors.status.danger.main,
                  fontWeight: 600,
                  display: 'block',
                  mb: 0.5,
                }}
              >
                Rejection Reason
              </Typography>
              <Paper variant="outlined" sx={sx.modalRejectionBox}>
                <Typography
                  variant="body2"
                  sx={{ color: colors.status.danger.text }}
                >
                  {request.reviewReason}
                </Typography>
              </Paper>
            </Box>
          )}

          {request.status === 'PENDING' && (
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
                    const id = request._id;
                    onClose();
                    onApprove(id);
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
          <Typography variant="caption" sx={{ color: colors.secondaryText }}>
            Employee Regularization Request
          </Typography>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: colors.foreground }}>
            {empName}
          </Typography>
          <Typography variant="body2" sx={{ color: colors.secondaryText }}>
            Date: {formatDate(request?.dateStr || request?.date)}
          </Typography>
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
