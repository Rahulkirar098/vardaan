import React from 'react';
import { View } from 'react-native';
import { Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import {
  AppAlert,
  AppButton,
  AppCheckbox,
  AppConfirmDialog,
  AppDatePicker,
  AppInput,
  AppModal,
  AppSelect,
  AppText,
  AppTimePicker,
} from '../../../components/common';
import {
  cancelRegularization,
  createRegularization,
  normalizeApiError,
  rejectRegularization,
  type RegularizationRecord,
  type RequestedAttendanceStatus,
} from '../../../services/api';
import {
  formatDateTimeDisplay,
  formatDisplayDate,
  formatHoursMinutes,
  formatTime12h,
  getLocalDateKey,
} from '../../../utils';
import {
  AttendanceStatusBadge,
  getPopulatedEmployeeMeta,
  getPopulatedEmployeeName,
} from './components';
import styles from './styles';

const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const STATUS_OPTIONS = [
  { label: 'Present', value: 'PRESENT' },
  { label: 'Half Day', value: 'HALF_DAY' },
];

interface RequestRegularizationFormValues {
  requestedStatus: RequestedAttendanceStatus;
  checkIn: string;
  checkOut: string;
  isOvernightShift: boolean;
  reason: string;
}

const requestRegularizationSchema = Yup.object({
  requestedStatus: Yup.mixed<RequestedAttendanceStatus>()
    .oneOf(['PRESENT', 'HALF_DAY'])
    .required('Attendance status is required.'),
  checkIn: Yup.string()
    .trim()
    .test(
      'time-format',
      'Use 24-hour HH:MM format (e.g. 09:00).',
      value => !value || TIME_24H_REGEX.test(value),
    ),
  checkOut: Yup.string()
    .trim()
    .test(
      'time-format',
      'Use 24-hour HH:MM format (e.g. 17:30).',
      value => !value || TIME_24H_REGEX.test(value),
    )
    .test(
      'after-check-in',
      'Check-out time must be after check-in time unless overnight shift is selected.',
      function (value) {
        const { checkIn, isOvernightShift } =
          this.parent as RequestRegularizationFormValues;
        if (
          isOvernightShift ||
          !value ||
          !checkIn ||
          !TIME_24H_REGEX.test(checkIn)
        ) {
          return true;
        }
        return value > checkIn;
      },
    ),
  isOvernightShift: Yup.boolean(),
  reason: Yup.string()
    .trim()
    .required('Please provide a reason for the regularization request.'),
});

function clampDateToToday(candidate?: Date | null): Date {
  const now = new Date();
  if (!candidate || Number.isNaN(candidate.getTime())) {
    return now;
  }
  return getLocalDateKey(candidate) > getLocalDateKey(now) ? now : candidate;
}

export interface RequestRegularizationModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (message?: string) => void;
  initialDate?: Date | null;
}

export function RequestRegularizationModal({
  visible,
  onClose,
  onSuccess,
  initialDate,
}: RequestRegularizationModalProps) {
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(
    () => clampDateToToday(initialDate),
  );
  const [dateError, setDateError] = React.useState<string | undefined>();
  const [apiError, setApiError] = React.useState<string | null>(null);
  const submitRef = React.useRef<(() => void) | null>(null);
  const [isFormSubmitting, setIsFormSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (visible) {
      setSelectedDate(clampDateToToday(initialDate));
      setDateError(undefined);
      setApiError(null);
      setIsFormSubmitting(false);
    }
  }, [visible, initialDate]);

  const handleFormSubmit = async (
    values: RequestRegularizationFormValues,
    helpers: FormikHelpers<RequestRegularizationFormValues>,
  ) => {
    if (!selectedDate) {
      setDateError('Attendance date is required.');
      helpers.setSubmitting(false);
      return;
    }

    const dateStr = getLocalDateKey(selectedDate);
    const todayKey = getLocalDateKey(new Date());
    if (!dateStr || dateStr > todayKey) {
      setDateError('Regularization cannot be requested for a future date.');
      helpers.setSubmitting(false);
      return;
    }

    setDateError(undefined);
    setApiError(null);
    setIsFormSubmitting(true);

    const trimmedIn = values.checkIn.trim();
    const trimmedOut = values.checkOut.trim();

    try {
      const response = await createRegularization({
        date: dateStr,
        dateStr,
        requestedStatus: values.requestedStatus,
        requestedCheckIn: trimmedIn || null,
        requestedCheckOut: trimmedOut || null,
        isOvernightShift: values.isOvernightShift,
        reason: values.reason.trim(),
      });

      helpers.resetForm();
      onSuccess(response.message?.trim());
      onClose();
    } catch (error) {
      const normalized = normalizeApiError(error);
      setApiError(normalized.message);
    } finally {
      helpers.setSubmitting(false);
      setIsFormSubmitting(false);
    }
  };

  return (
    <AppModal
      description="Request correction for attendance that was missing or incorrect."
      footer={
        <View style={styles.modalFooterRow}>
          <AppButton
            disabled={isFormSubmitting}
            onPress={onClose}
            size="small"
            testID="reg-modal-cancel-button"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isFormSubmitting}
            loading={isFormSubmitting}
            onPress={() => submitRef.current?.()}
            size="small"
            testID="reg-modal-submit-button"
            title="Submit Request"
            variant="primary"
          />
        </View>
      }
      onClose={onClose}
      scrollable
      size="large"
      testID="request-regularization-modal"
      title="Request Regularization"
      visible={visible}
    >
      <Formik<RequestRegularizationFormValues>
        enableReinitialize
        initialValues={{
          requestedStatus: 'PRESENT',
          checkIn: '',
          checkOut: '',
          isOvernightShift: false,
          reason: '',
        }}
        onSubmit={handleFormSubmit}
        validationSchema={requestRegularizationSchema}
      >
        {({
          values,
          errors,
          touched,
          submitCount,
          setFieldValue,
          setFieldTouched,
          handleSubmit,
          isSubmitting,
        }) => {
          submitRef.current = handleSubmit;

          const checkInError =
            touched.checkIn || submitCount > 0 ? errors.checkIn : undefined;
          const checkOutError =
            touched.checkOut || submitCount > 0 ? errors.checkOut : undefined;
          const reasonError =
            touched.reason || submitCount > 0 ? errors.reason : undefined;

          return (
            <View style={styles.modalFormBody}>
              {apiError ? (
                <AppAlert
                  message={apiError}
                  testID="reg-modal-error-alert"
                  variant="error"
                />
              ) : null}

              <AppDatePicker
                disabled={isSubmitting}
                error={dateError}
                label="Attendance Date"
                maximumDate={new Date()}
                onChange={nextDate => {
                  setSelectedDate(nextDate);
                  setDateError(undefined);
                }}
                required
                testID="reg-modal-date-picker"
                value={selectedDate}
              />

              <AppSelect
                disabled={isSubmitting}
                label="Attendance Status"
                onChange={nextVal =>
                  setFieldValue(
                    'requestedStatus',
                    (nextVal as RequestedAttendanceStatus) ?? 'PRESENT',
                  )
                }
                options={STATUS_OPTIONS}
                required
                testID="reg-modal-status-select"
                value={values.requestedStatus}
              />

              <View style={styles.pairGrid}>
                <View style={styles.filterPickerWrap}>
                  <AppTimePicker
                    disabled={isSubmitting}
                    error={checkInError}
                    helperText="Optional check-in time"
                    label="Check In (Start Time)"
                    onChange={nextTime => {
                      setFieldValue('checkIn', nextTime ?? '');
                      setFieldTouched('checkIn', true, false);
                    }}
                    placeholder="Select start time"
                    testID="reg-modal-checkin-picker"
                    value={values.checkIn || null}
                  />
                </View>

                <View style={styles.filterPickerWrap}>
                  <AppTimePicker
                    disabled={isSubmitting}
                    error={checkOutError}
                    helperText="Optional check-out time"
                    label="Check Out (End Time)"
                    onChange={nextTime => {
                      setFieldValue('checkOut', nextTime ?? '');
                      setFieldTouched('checkOut', true, false);
                    }}
                    placeholder="Select end time"
                    testID="reg-modal-checkout-picker"
                    value={values.checkOut || null}
                  />
                </View>
              </View>

              <AppCheckbox
                checked={values.isOvernightShift}
                disabled={isSubmitting}
                label="Overnight shift (check-out is on the next day)"
                onChange={checked => setFieldValue('isOvernightShift', checked)}
                testID="reg-modal-overnight-checkbox"
              />

              <AppInput
                disabled={isSubmitting}
                error={reasonError}
                helperText="Detailed explanation for review"
                label="Reason"
                multiline
                numberOfLines={3}
                onBlur={() => setFieldTouched('reason', true)}
                onChangeText={text => setFieldValue('reason', text)}
                placeholder="Explain why regularization is needed..."
                required
                testID="reg-modal-reason-input"
                value={values.reason}
              />
            </View>
          );
        }}
      </Formik>
    </AppModal>
  );
}

export interface CancelRegularizationModalProps {
  request: RegularizationRecord | null;
  onClose: () => void;
  onSuccess: (message?: string) => void;
}

export function CancelRegularizationModal({
  request,
  onClose,
  onSuccess,
}: CancelRegularizationModalProps) {
  const [submitting, setSubmitting] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (request) {
      setApiError(null);
      setSubmitting(false);
    }
  }, [request]);

  const handleConfirm = async () => {
    if (!request || submitting) {
      return;
    }
    setSubmitting(true);
    setApiError(null);
    try {
      const response = await cancelRegularization(request._id);
      onSuccess(response.message?.trim());
      onClose();
    } catch (error) {
      setApiError(normalizeApiError(error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppModal
      description="Are you sure you want to cancel this regularization request?"
      footer={
        <View style={styles.modalFooterRow}>
          <AppButton
            disabled={submitting}
            onPress={onClose}
            size="small"
            testID="cancel-reg-modal-close"
            title="Keep Request"
            variant="outline"
          />
          <AppButton
            disabled={submitting}
            loading={submitting}
            onPress={handleConfirm}
            size="small"
            testID="cancel-reg-modal-confirm"
            title="Cancel Request"
            variant="danger"
          />
        </View>
      }
      onClose={onClose}
      size="small"
      testID="cancel-regularization-modal"
      title="Cancel Regularization Request"
      visible={Boolean(request)}
    >
      <View style={styles.modalFormBody}>
        {apiError ? <AppAlert message={apiError} variant="error" /> : null}
        {request ? (
          <AppText color="textSecondary" variant="bodySmall">
            {`Attendance date: ${formatDisplayDate(request.dateStr || request.date)}`}
          </AppText>
        ) : null}
      </View>
    </AppModal>
  );
}

export interface ApproveRegularizationModalProps {
  request: RegularizationRecord | null;
  submitting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ApproveRegularizationModal({
  request,
  submitting,
  onConfirm,
  onClose,
}: ApproveRegularizationModalProps) {
  const empName = getPopulatedEmployeeName(request?.employeeId);
  const dateLabel = request
    ? formatDisplayDate(request.dateStr || request.date)
    : '';

  return (
    <AppConfirmDialog
      cancelLabel="Cancel"
      confirmLabel="Approve Request"
      confirmTestID="approve-reg-modal-confirm"
      description={
        request
          ? `Approve ${empName}'s regularization request for ${dateLabel}? This updates their attendance record.`
          : ''
      }
      loading={submitting}
      onClose={onClose}
      onConfirm={onConfirm}
      testID="approve-regularization-modal"
      title="Approve Regularization Request"
      visible={Boolean(request)}
    />
  );
}

export interface RegularizationDetailsModalProps {
  request: RegularizationRecord | null;
  canApprove: boolean;
  canReject: boolean;
  actionLoading: boolean;
  onClose: () => void;
  onApprove: (request: RegularizationRecord) => void;
  onRequestReject: (request: RegularizationRecord) => void;
}

export function RegularizationDetailsModal({
  request,
  canApprove,
  canReject,
  actionLoading,
  onClose,
  onApprove,
  onRequestReject,
}: RegularizationDetailsModalProps) {
  const isPending = String(request?.status ?? '').toUpperCase() === 'PENDING';
  const empName = getPopulatedEmployeeName(request?.employeeId);
  const empMeta = getPopulatedEmployeeMeta(request?.employeeId);
  const empEmail =
    request?.employeeId && typeof request.employeeId !== 'string'
      ? request.employeeId.email
      : undefined;

  return (
    <AppModal
      description="Inspect complete details of the regularization request."
      footer={
        <View style={styles.modalFooterRow}>
          <AppButton
            onPress={onClose}
            size="small"
            testID="reg-details-close-button"
            title="Close"
            variant="outline"
          />
          {request && isPending && canReject ? (
            <AppButton
              disabled={actionLoading}
              onPress={() => {
                onClose();
                onRequestReject(request);
              }}
              size="small"
              testID="reg-details-reject-button"
              title="Reject"
              variant="danger"
            />
          ) : null}
          {request && isPending && canApprove ? (
            <AppButton
              disabled={actionLoading}
              onPress={() => {
                onClose();
                onApprove(request);
              }}
              size="small"
              testID="reg-details-approve-button"
              title="Approve"
              variant="primary"
            />
          ) : null}
        </View>
      }
      onClose={onClose}
      scrollable
      size="large"
      testID="regularization-details-modal"
      title="Regularization Request Details"
      visible={Boolean(request)}
    >
      {request ? (
        <View style={styles.modalFormBody}>
          <View style={styles.detailPanel}>
            <AppText color="textSecondary" variant="caption" weight="semibold">
              EMPLOYEE INFORMATION
            </AppText>
            <AppText color="primaryDark" variant="body" weight="bold">
              {empName}
            </AppText>
            <AppText color="textSecondary" variant="bodySmall">
              {empMeta}
            </AppText>
            {empEmail ? (
              <AppText color="textSecondary" variant="caption">
                {empEmail}
              </AppText>
            ) : null}
          </View>

          <View style={styles.pairGrid}>
            <View style={styles.pairTile}>
              <AppText color="textSecondary" variant="caption">
                Attendance Date
              </AppText>
              <AppText color="primaryDark" variant="bodySmall" weight="bold">
                {formatDisplayDate(request.dateStr || request.date)}
              </AppText>
            </View>
            <View style={styles.pairTile}>
              <AppText color="textSecondary" variant="caption">
                Request Status
              </AppText>
              <View>
                <AttendanceStatusBadge status={request.status} />
              </View>
            </View>
            <View style={styles.pairTile}>
              <AppText color="textSecondary" variant="caption">
                Requested Status
              </AppText>
              <View>
                <AttendanceStatusBadge status={request.requestedStatus} />
              </View>
            </View>
            <View style={styles.pairTile}>
              <AppText color="textSecondary" variant="caption">
                Submitted At
              </AppText>
              <AppText color="textSecondary" variant="caption">
                {formatDateTimeDisplay(request.submittedAt || request.createdAt)}
              </AppText>
            </View>
            <View style={styles.pairTile}>
              <AppText color="textSecondary" variant="caption">
                Requested Check In
              </AppText>
              <AppText color="primaryDark" variant="bodySmall" weight="bold">
                {formatTime12h(request.requestedCheckIn)}
              </AppText>
            </View>
            <View style={styles.pairTile}>
              <AppText color="textSecondary" variant="caption">
                Requested Check Out
              </AppText>
              <AppText color="primaryDark" variant="bodySmall" weight="bold">
                {formatTime12h(request.requestedCheckOut)}
              </AppText>
            </View>
          </View>

          <View style={styles.detailPanel}>
            <AppText color="textSecondary" variant="caption" weight="semibold">
              Current Attendance Record
            </AppText>
            {request.attendanceId ? (
              <>
                <View>
                  <AttendanceStatusBadge status={request.attendanceId.status} />
                </View>
                <AppText color="textSecondary" variant="caption">
                  {`Check In: ${formatTime12h(request.attendanceId.checkIn)} • Check Out: ${formatTime12h(request.attendanceId.checkOut)}${typeof request.attendanceId.workingMinutes === 'number' ? ` • Duration: ${formatHoursMinutes(request.attendanceId.workingMinutes)}` : ''}`}
                </AppText>
              </>
            ) : (
              <AppText color="textSecondary" variant="bodySmall">
                No attendance record found for this date.
              </AppText>
            )}
          </View>

          {request.reviewedAt || request.cancelledAt ? (
            <View style={styles.noteBox}>
              {request.reviewedAt ? (
                <AppText color="textSecondary" variant="caption">
                  {`Reviewed on ${formatDateTimeDisplay(request.reviewedAt)}`}
                </AppText>
              ) : null}
              {request.cancelledAt ? (
                <AppText color="textSecondary" variant="caption">
                  {`Cancelled on ${formatDateTimeDisplay(request.cancelledAt)}`}
                </AppText>
              ) : null}
            </View>
          ) : null}

          <View style={styles.noteBox}>
            <AppText color="textSecondary" variant="caption" weight="semibold">
              Employee Reason
            </AppText>
            <AppText color="textPrimary" variant="bodySmall">
              {request.reason || 'No reason provided.'}
            </AppText>
          </View>

          {request.reviewReason ? (
            <View style={styles.rejectionBox}>
              <AppText color="error" variant="caption" weight="semibold">
                Rejection Reason
              </AppText>
              <AppText color="error" variant="bodySmall">
                {request.reviewReason}
              </AppText>
            </View>
          ) : null}
        </View>
      ) : null}
    </AppModal>
  );
}

export interface RejectRegularizationModalProps {
  request: RegularizationRecord | null;
  onClose: () => void;
  onSuccess: (message?: string) => void;
}

export function RejectRegularizationModal({
  request,
  onClose,
  onSuccess,
}: RejectRegularizationModalProps) {
  const [reason, setReason] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (request) {
      setReason('');
      setApiError(null);
      setSubmitting(false);
    }
  }, [request]);

  const handleConfirm = async () => {
    if (!request || submitting) {
      return;
    }
    setSubmitting(true);
    setApiError(null);
    try {
      const response = await rejectRegularization(request._id, {
        reviewReason: reason.trim() || undefined,
      });
      onSuccess(response.message?.trim());
      onClose();
    } catch (error) {
      setApiError(normalizeApiError(error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppModal
      description="Provide an optional reason before rejecting this regularization request."
      footer={
        <View style={styles.modalFooterRow}>
          <AppButton
            disabled={submitting}
            onPress={onClose}
            size="small"
            testID="reject-reg-modal-close"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={submitting}
            loading={submitting}
            onPress={handleConfirm}
            size="small"
            testID="reject-reg-modal-confirm"
            title="Reject Request"
            variant="danger"
          />
        </View>
      }
      onClose={onClose}
      size="medium"
      testID="reject-regularization-modal"
      title="Reject Regularization Request"
      visible={Boolean(request)}
    >
      <View style={styles.modalFormBody}>
        {apiError ? <AppAlert message={apiError} variant="error" /> : null}
        <AppInput
          disabled={submitting}
          label="Rejection Reason"
          multiline
          numberOfLines={3}
          onChangeText={setReason}
          placeholder="Reason for rejection (optional)"
          testID="reject-reg-reason-input"
          value={reason}
        />
      </View>
    </AppModal>
  );
}
