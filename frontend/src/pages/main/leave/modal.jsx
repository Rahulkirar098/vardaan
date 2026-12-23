import { useMemo, useState } from 'react';
import {
  Box,
  Chip,
  Paper,
  Stack,
} from '@mui/material';
import {
  EventNoteRounded,
  HighlightOffRounded,
  VisibilityRounded,
} from '@mui/icons-material';

import { leaveService, normalizeApiError } from '../../../services/api';
import { colors } from '../../../theme/tokens';
import {
  formatCalendarDate,
  formatDate,
  formatDateTime,
  getCalendarDateKey,
  getTodayDateStr,
  parseLocalDateStr,
} from '../../../utils/date';
import { getLeaveTypeMeta, LEAVE_TYPES } from './components';
import { leaveStyles as sx } from './styles';
import {
  AppAlert,
  AppButton,
  AppDatePicker,
  AppInput,
  AppSelect,
  AppText,
  ConfirmDialog,
  Modal,
  StatusBadge,
} from '../../../components/common';

function ApplyLeaveModalContent({ open, onClose, onSuccess }) {
  const todayStr = getTodayDateStr();
  const [leaveType, setLeaveType] = useState('CASUAL');
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [dayType, setDayType] = useState('FULL_DAY');
  const [halfDaySession, setHalfDaySession] = useState('FIRST_HALF');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const totalDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const start = parseLocalDateStr(startDate);
    const end = parseLocalDateStr(endDate);
    if (!start || !end) return 0;

    const startUTC = Date.UTC(
      start.getFullYear(),
      start.getMonth(),
      start.getDate(),
    );
    const endUTC = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
    const diffDays =
      Math.floor((endUTC - startUTC) / (1000 * 60 * 60 * 24)) + 1;

    if (diffDays <= 0) return 0;
    if (dayType === 'HALF_DAY') {
      return diffDays === 1 ? 0.5 : Math.max(0.5, diffDays - 0.5);
    }
    return diffDays;
  }, [startDate, endDate, dayType]);

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!startDate || !endDate) {
      setError('Start Date and End Date are both required.');
      return;
    }

    if (startDate < todayStr) {
      setError('Start Date cannot be in the past.');
      return;
    }

    if (totalDays <= 0) {
      setError('End Date cannot be before Start Date.');
      return;
    }

    if (!reason.trim()) {
      setError('Please provide a reason for the leave request.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const isHalf = dayType === 'HALF_DAY';
      const res = await leaveService.applyLeave({
        leaveType,
        startDate,
        endDate,
        isHalfDay: isHalf,
        halfDaySession: isHalf ? halfDaySession : null,
        reason: reason.trim(),
      });
      onSuccess?.(res?.message);
      onClose();
    } catch (err) {
      setError(
        normalizeApiError(err).message || 'Failed to submit leave request.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Apply for Leave"
      description="Submit a new leave request for authorization."
      startIcon={EventNoteRounded}
      submitLabel="Submit Leave Request"
      cancelLabel="Cancel"
      submitting={submitting}
      onSubmit={handleSubmit}
      maxWidth="sm"
    >
      <Stack spacing={2.5} sx={sx.modalStack}>
        {error && (
          <AppAlert
            severity="error"
            onClose={() => setError('')}
            sx={sx.alertRadius}
          >
            {error}
          </AppAlert>
        )}

        <AppSelect
          label="Leave Type"
          value={leaveType}
          onChange={(e) => setLeaveType(e.target.value)}
          required
          fullWidth
          placeholder="Select Leave Type"
          options={LEAVE_TYPES.map((t) => ({ value: t.key, label: t.label }))}
        />

        <Box sx={sx.twoColGrid}>
          <AppDatePicker
            label="Start Date"
            fullWidth
            required
            slotProps={{ htmlInput: { min: todayStr } }}
            value={startDate}
            onChange={(e) => {
              const newStart = e.target.value;
              setStartDate(newStart);
              if (endDate && newStart && endDate < newStart) {
                setEndDate(newStart);
              }
            }}
          />
          <AppDatePicker
            label="End Date"
            fullWidth
            required
            slotProps={{ htmlInput: { min: startDate || todayStr } }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns:
              dayType === 'HALF_DAY' ? { xs: '1fr', sm: '1fr 1fr' } : '1fr',
            gap: 2,
          }}
        >
          <AppSelect
            label="Day Type"
            value={dayType}
            onChange={(e) => setDayType(e.target.value)}
            required
            fullWidth
            options={[
              { value: 'FULL_DAY', label: 'Full Day' },
              { value: 'HALF_DAY', label: 'Half Day' },
            ]}
          />

          {dayType === 'HALF_DAY' && (
            <AppSelect
              label="Half Day Session"
              value={halfDaySession}
              onChange={(e) => setHalfDaySession(e.target.value)}
              required
              fullWidth
              options={[
                { value: 'FIRST_HALF', label: 'First Half (Morning)' },
                { value: 'SECOND_HALF', label: 'Second Half (Afternoon)' },
              ]}
            />
          )}
        </Box>

        <Box sx={sx.durationBanner(totalDays > 0)}>
          <Box>
            <AppText
              variant="body2"
              sx={{
                fontWeight: 600,
                color:
                  totalDays > 0
                    ? colors.status.success.text
                    : colors.status.danger.text,
              }}
            >
              Calculated Duration
            </AppText>
            {dayType === 'HALF_DAY' && totalDays > 0 && (
              <AppText
                variant="caption"
                sx={{
                  color: colors.status.success.text,
                  display: 'block',
                  mt: 0.25,
                }}
              >
                {startDate === endDate
                  ? `Half Day: ${halfDaySession === 'FIRST_HALF' ? 'First Half (Morning)' : 'Second Half (Afternoon)'}`
                  : `Includes half-day session on end date (${formatDate(endDate)})`}
              </AppText>
            )}
          </Box>
          <Chip
            label={
              totalDays > 0
                ? `${totalDays} ${totalDays === 1 ? 'Day' : 'Days'}`
                : 'Invalid Dates'
            }
            size="small"
            sx={{
              fontWeight: 700,
              backgroundColor:
                totalDays > 0
                  ? colors.status.success.main
                  : colors.status.danger.main,
              color: colors.primaryForeground,
            }}
          />
        </Box>

        <AppInput
          label="Reason for Leave"
          multiline
          rows={3}
          fullWidth
          required
          placeholder="Enter reason for leave..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </Stack>
    </Modal>
  );
}

export function ApplyLeaveModal(props) {
  if (!props.open) return null;
  return <ApplyLeaveModalContent {...props} />;
}

function RejectLeaveModalContent({ open, leave, onClose, onSuccess }) {
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!rejectionReason.trim()) {
      setError('A rejection reason is required.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await leaveService.rejectLeave(leave._id, {
        rejectionReason: rejectionReason.trim(),
      });
      onSuccess?.(res?.message);
      onClose();
    } catch (err) {
      setError(
        normalizeApiError(err).message || 'Failed to reject leave request.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reject Leave Request"
      description="Specify the justification for rejecting this leave request."
      startIcon={HighlightOffRounded}
      submitLabel="Reject Leave"
      cancelLabel="Cancel"
      submitting={submitting}
      onSubmit={handleSubmit}
      maxWidth="sm"
    >
      <Stack spacing={2} sx={sx.modalStack}>
        {error && (
          <AppAlert
            severity="error"
            onClose={() => setError('')}
            sx={sx.alertRadius}
          >
            {error}
          </AppAlert>
        )}

        <Box sx={sx.summaryBox}>
          <AppText variant="caption" color="text.secondary">
            Employee Leave Request
          </AppText>
          <AppText variant="subtitle2" sx={{ fontWeight: 600 }}>
            {leave?.employeeId?.firstName} {leave?.employeeId?.lastName} (
            {getLeaveTypeMeta(leave?.leaveType).label})
          </AppText>
          <AppText variant="body2" color="text.secondary">
            {formatCalendarDate(leave?.startDate)} → {formatCalendarDate(leave?.endDate)} (
            {leave?.totalDays} {leave?.totalDays === 1 ? 'Day' : 'Days'}
            {leave?.isHalfDay
              ? `, ${leave?.halfDaySession === 'SECOND_HALF' ? '2nd Half' : '1st Half'}`
              : ''}
            )
          </AppText>
        </Box>

        <AppInput
          label="Rejection Reason"
          multiline
          rows={5}
          fullWidth
          required
          placeholder="Provide the reason for rejecting this request..."
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
        />
      </Stack>
    </Modal>
  );
}

export function RejectLeaveModal(props) {
  if (!props.open) return null;
  return (
    <RejectLeaveModalContent
      key={props.leave?._id || 'reject'}
      {...props}
    />
  );
}

export function LeaveDetailsModal({
  open,
  leave,
  canApprove = false,
  canReject = false,
  canCancel = false,
  onApprove,
  onReject,
  onCancel,
  onClose,
}) {
  if (!leave) return null;

  const typeMeta = getLeaveTypeMeta(leave.leaveType);
  const emp = leave.employeeId || {};
  const statusLower = String(leave.status || '').toLowerCase();
  const isMultiDayHalf =
    Boolean(leave.isHalfDay) &&
    getCalendarDateKey(leave.startDate) !== getCalendarDateKey(leave.endDate);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Leave Details"
      description="Read-only summary of the employee leave request and review history."
      startIcon={VisibilityRounded}
      maxWidth="sm"
      hideSubmit={true}
      closeLabel="Close"
    >
      <Stack spacing={2.5} sx={sx.modalStack}>
        <Box sx={sx.statusHeaderCard}>
          <Box>
            <AppText
              variant="caption"
              color="text.secondary"
              sx={sx.statusLabel}
            >
              Leave Status
            </AppText>
            <Box sx={{ mt: 0.5 }}>
              <StatusBadge status={leave.status} />
            </Box>
          </Box>
          <Chip
            label={typeMeta.label}
            sx={{
              fontWeight: 700,
              backgroundColor: `${typeMeta.color}15`,
              color: typeMeta.color,
              border: `1px solid ${typeMeta.color}40`,
            }}
          />
        </Box>

        <Box sx={sx.twoColGrid}>
          <Paper variant="outlined" sx={sx.detailPaper}>
            <AppText variant="caption" color="text.secondary">
              Employee
            </AppText>
            <AppText variant="subtitle2" sx={{ fontWeight: 700, mt: 0.25 }}>
              {emp.firstName
                ? `${emp.firstName} ${emp.lastName}`
                : leave.appliedBy?.name || '—'}
            </AppText>
            <AppText variant="caption" color="text.secondary">
              ID: {emp.employeeId || '—'}{' '}
              {emp.positionId?.name ? `• ${emp.positionId.name}` : ''}
            </AppText>
          </Paper>

          <Paper variant="outlined" sx={sx.detailPaper}>
            <AppText variant="caption" color="text.secondary">
              Duration
            </AppText>
            <AppText variant="subtitle2" sx={{ fontWeight: 700, mt: 0.25 }}>
              {leave.totalDays} {leave.totalDays === 1 ? 'Day' : 'Days'}
              {leave.isHalfDay && (
                <Chip
                  label={
                    leave.halfDaySession === 'SECOND_HALF'
                      ? '2nd Half'
                      : '1st Half'
                  }
                  size="small"
                  sx={{ ml: 1, height: 20, fontSize: 10, fontWeight: 700 }}
                />
              )}
            </AppText>
            <AppText variant="caption" color="text.secondary">
              {formatCalendarDate(leave.startDate)} → {formatCalendarDate(leave.endDate)}
            </AppText>
            {isMultiDayHalf && (
              <AppText
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mt: 0.25 }}
              >
                Half day applies on end date ({formatCalendarDate(leave.endDate)})
              </AppText>
            )}
          </Paper>
        </Box>

        <Paper variant="outlined" sx={sx.detailPaper}>
          <AppText variant="caption" color="text.secondary">
            Reason for Leave
          </AppText>
          <AppText variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
            {leave.reason || '—'}
          </AppText>
        </Paper>

        {statusLower === 'approved' && (
          <Box sx={sx.auditBox(colors.status.success)}>
            <AppText
              variant="caption"
              sx={sx.auditTitle(colors.status.success)}
            >
              Approval Details
            </AppText>
            <AppText
              variant="body2"
              sx={sx.auditText(colors.status.success)}
            >
              Approved by{' '}
              <strong>{leave.approvedBy?.name || 'Administrator'}</strong> on{' '}
              {formatDateTime(leave.approvedAt)}
            </AppText>
          </Box>
        )}

        {statusLower === 'rejected' && (
          <Box sx={sx.auditBox(colors.status.danger)}>
            <AppText
              variant="caption"
              sx={sx.auditTitle(colors.status.danger)}
            >
              Rejection Details
            </AppText>
            <AppText
              variant="body2"
              sx={sx.auditText(colors.status.danger)}
            >
              Rejected by{' '}
              <strong>{leave.rejectedBy?.name || 'Authorized Approver'}</strong>{' '}
              on {formatDateTime(leave.rejectedAt)}
            </AppText>
            <AppText
              variant="body2"
              sx={{
                color: colors.status.danger.text,
                mt: 1,
                fontStyle: 'italic',
              }}
            >
              Reason: &ldquo;{leave.rejectionReason || 'No reason provided'}
              &rdquo;
            </AppText>
          </Box>
        )}

        {statusLower === 'cancelled' && (
          <Box sx={sx.auditBox(colors.status.neutral)}>
            <AppText
              variant="caption"
              sx={sx.auditTitle(colors.status.neutral)}
            >
              Cancellation Details
            </AppText>
            <AppText
              variant="body2"
              sx={sx.auditText(colors.status.neutral)}
            >
              Cancelled by{' '}
              <strong>{leave.cancelledBy?.name || 'Requester'}</strong> on{' '}
              {formatDateTime(leave.cancelledAt)}
            </AppText>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 1 }}>
          <AppText variant="caption" color="text.secondary">
            Requested on: {formatDateTime(leave.createdAt)}
          </AppText>
          <AppText variant="caption" color="text.secondary">
            Ref: {leave._id}
          </AppText>
        </Box>

        {(canApprove || canReject || canCancel) && (
          <Stack
            direction="row"
            spacing={1.25}
            justifyContent="flex-end"
            sx={{ pt: 1 }}
          >
            {canCancel && onCancel && (
              <AppButton
                variant="outlined"
                color="danger"
                size="small"
                onClick={() => {
                  const target = leave;
                  onClose();
                  onCancel(target);
                }}
              >
                Cancel Request
              </AppButton>
            )}
            {canReject && onReject && (
              <AppButton
                variant="outlined"
                color="danger"
                size="small"
                onClick={() => {
                  const target = leave;
                  onClose();
                  onReject(target);
                }}
              >
                Reject
              </AppButton>
            )}
            {canApprove && onApprove && (
              <AppButton
                variant="primary"
                size="small"
                onClick={() => {
                  const target = leave;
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
    </Modal>
  );
}

export function ApproveLeaveDialog({
  leave,
  loading,
  onCancel,
  onConfirm,
}) {
  return (
    <ConfirmDialog
      open={!!leave}
      title="Approve Leave Request"
      description={`Are you sure you want to approve the ${getLeaveTypeMeta(leave?.leaveType).label} for ${
        leave?.employeeId?.firstName || ''
      } ${leave?.employeeId?.lastName || ''} (${formatCalendarDate(leave?.startDate)} → ${formatCalendarDate(leave?.endDate)}, ${leave?.totalDays} ${
        leave?.totalDays === 1 ? 'Day' : 'Days'
      })?`}
      confirmLabel="Approve Leave"
      confirmColor="success"
      loading={loading}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}

export function CancelLeaveDialog({
  leave,
  loading,
  onCancel,
  onConfirm,
}) {
  const empName = leave?.employeeId?.firstName
    ? `${leave.employeeId.firstName} ${leave.employeeId.lastName || ''}`.trim()
    : '';
  const typeLabel = getLeaveTypeMeta(leave?.leaveType).label;
  const dateRange = `${formatCalendarDate(leave?.startDate)} → ${formatCalendarDate(leave?.endDate)}`;
  const isApproved = String(leave?.status || '').toLowerCase() === 'approved';

  return (
    <ConfirmDialog
      open={!!leave}
      title="Cancel Leave Request"
      description={`Are you sure you want to cancel${empName ? ` ${empName}'s` : ' this'}${isApproved ? ' approved' : ''} ${typeLabel} (${dateRange}, ${leave?.totalDays} ${leave?.totalDays === 1 ? 'Day' : 'Days'})?`}
      confirmLabel="Cancel Request"
      confirmColor="warning"
      danger
      loading={loading}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}
