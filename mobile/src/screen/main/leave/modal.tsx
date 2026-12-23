import React from 'react';
import { View } from 'react-native';
import { Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import {
  AppAlert,
  AppBadge,
  AppButton,
  AppDatePicker,
  AppInput,
  AppModal,
  AppSelect,
  AppText,
} from '../../../components/common';
import {
  applyLeave,
  approveLeave,
  cancelLeave,
  normalizeApiError,
  rejectLeave,
  type HalfDaySession,
  type LeaveRecord,
  type LeaveType,
} from '../../../services/api';
import {
  formatCalendarDisplayDate,
  formatDateTimeDisplay,
  formatDisplayDate,
  getCalendarDateKey,
  getLocalDateKey,
} from '../../../utils';
import {
  getLeaveEmployeeMeta,
  getLeaveEmployeeName,
  getLeaveRecordId,
  getLeaveTypeMeta,
  LEAVE_TYPE_OPTIONS,
  LeaveStatusBadge,
  LeaveTypeBadge,
} from './components';
import styles from './styles';

type DayType = 'FULL_DAY' | 'HALF_DAY';

interface ApplyLeaveFormValues {
  leaveType: LeaveType;
  dayType: DayType;
  halfDaySession: HalfDaySession;
  reason: string;
}

const applyLeaveSchema = Yup.object({
  leaveType: Yup.string().required('Leave type is required.'),
  dayType: Yup.mixed<DayType>()
    .oneOf(['FULL_DAY', 'HALF_DAY'])
    .required('Day type is required.'),
  halfDaySession: Yup.mixed<HalfDaySession>().oneOf([
    'FIRST_HALF',
    'SECOND_HALF',
  ]),
  reason: Yup.string()
    .trim()
    .required('Please provide a reason for the leave request.'),
});

function calculateTotalDays(
  startDate: Date | null,
  endDate: Date | null,
  dayType: DayType,
): number {
  if (!startDate || !endDate) return 0;
  const startUtc = Date.UTC(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate(),
  );
  const endUtc = Date.UTC(
    endDate.getFullYear(),
    endDate.getMonth(),
    endDate.getDate(),
  );
  const diffDays = Math.floor((endUtc - startUtc) / (1000 * 60 * 60 * 24)) + 1;
  if (diffDays <= 0) return 0;
  if (dayType === 'HALF_DAY') {
    return diffDays === 1 ? 0.5 : Math.max(0.5, diffDays - 0.5);
  }
  return diffDays;
}

export interface ApplyLeaveModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (message?: string) => void;
}

export function ApplyLeaveModal({
  visible,
  onClose,
  onSuccess,
}: ApplyLeaveModalProps) {
  const [startDate, setStartDate] = React.useState<Date | null>(
    () => new Date(),
  );
  const [endDate, setEndDate] = React.useState<Date | null>(() => new Date());
  const [dateError, setDateError] = React.useState<string | undefined>();
  const [apiError, setApiError] = React.useState<string | null>(null);
  const submitRef = React.useRef<(() => void) | null>(null);
  const resetFormRef = React.useRef<(() => void) | null>(null);
  const [isFormSubmitting, setIsFormSubmitting] = React.useState(false);
  const [todayDate, setTodayDate] = React.useState<Date>(() => new Date());

  React.useEffect(() => {
    if (visible) {
      const now = new Date();
      setTodayDate(now);
      setStartDate(now);
      setEndDate(now);
      setDateError(undefined);
      setApiError(null);
      setIsFormSubmitting(false);
      resetFormRef.current?.();
    }
  }, [visible]);

  const leaveTypeOptions = React.useMemo(
    () =>
      LEAVE_TYPE_OPTIONS.map(item => ({
        label: item.label,
        value: item.value,
      })),
    [],
  );

  const dayTypeOptions = React.useMemo(
    () => [
      { label: 'Full Day', value: 'FULL_DAY' },
      { label: 'Half Day', value: 'HALF_DAY' },
    ],
    [],
  );

  const halfDayOptions = React.useMemo(
    () => [
      { label: 'First Half (Morning)', value: 'FIRST_HALF' },
      { label: 'Second Half (Afternoon)', value: 'SECOND_HALF' },
    ],
    [],
  );

  const handleFormSubmit = async (
    values: ApplyLeaveFormValues,
    helpers: FormikHelpers<ApplyLeaveFormValues>,
  ) => {
    if (!startDate || !endDate) {
      setDateError('Start Date and End Date are both required.');
      helpers.setSubmitting(false);
      return;
    }

    const startKey = getLocalDateKey(startDate);
    const endKey = getLocalDateKey(endDate);
    const todayKey = getLocalDateKey(new Date());
    if (startKey < todayKey) {
      setDateError('Start Date cannot be in the past.');
      helpers.setSubmitting(false);
      return;
    }

    const computedDays = calculateTotalDays(startDate, endDate, values.dayType);
    if (computedDays <= 0) {
      setDateError('End Date cannot be before Start Date.');
      helpers.setSubmitting(false);
      return;
    }

    setDateError(undefined);
    setApiError(null);
    setIsFormSubmitting(true);

    try {
      const isHalf = values.dayType === 'HALF_DAY';
      const response = await applyLeave({
        leaveType: values.leaveType,
        startDate: startKey,
        endDate: endKey,
        isHalfDay: isHalf,
        halfDaySession: isHalf ? values.halfDaySession : null,
        totalDays: computedDays,
        reason: values.reason.trim(),
      });

      helpers.resetForm();
      onSuccess(response.message?.trim());
      onClose();
    } catch (error) {
      setApiError(normalizeApiError(error).message);
    } finally {
      helpers.setSubmitting(false);
      setIsFormSubmitting(false);
    }
  };

  return (
    <AppModal
      closeOnBackButton={!isFormSubmitting}
      closeOnBackdropPress={!isFormSubmitting}
      description="Submit a new leave request for authorization."
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isFormSubmitting}
            onPress={onClose}
            size="small"
            testID="leave-apply-cancel-button"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isFormSubmitting}
            loading={isFormSubmitting}
            onPress={() => submitRef.current?.()}
            size="small"
            testID="leave-apply-submit-button"
            title="Submit Leave Request"
            variant="primary"
          />
        </View>
      }
      onClose={onClose}
      scrollable
      showCloseButton={!isFormSubmitting}
      size="large"
      testID="apply-leave-modal"
      title="Apply for Leave"
      visible={visible}
    >
      <Formik<ApplyLeaveFormValues>
        enableReinitialize
        initialValues={{
          leaveType: 'CASUAL',
          dayType: 'FULL_DAY',
          halfDaySession: 'FIRST_HALF',
          reason: '',
        }}
        onSubmit={handleFormSubmit}
        validationSchema={applyLeaveSchema}
      >
        {({
          values,
          errors,
          touched,
          submitCount,
          setFieldValue,
          setFieldTouched,
          handleSubmit,
          resetForm,
          isSubmitting,
        }) => {
          submitRef.current = handleSubmit;
          resetFormRef.current = resetForm;

          const totalDays = calculateTotalDays(
            startDate,
            endDate,
            values.dayType,
          );
          const sameDay =
            Boolean(startDate && endDate) &&
            getLocalDateKey(startDate!) === getLocalDateKey(endDate!);
          const reasonError =
            touched.reason || submitCount > 0 ? errors.reason : undefined;

          return (
            <View style={styles.modalBody}>
              {apiError ? (
                <AppAlert
                  message={apiError}
                  testID="leave-apply-error-alert"
                  variant="error"
                />
              ) : null}

              <AppSelect
                disabled={isSubmitting}
                label="Leave Type"
                onChange={nextVal => {
                  if (nextVal) {
                    setFieldValue('leaveType', nextVal);
                  }
                }}
                options={leaveTypeOptions}
                required
                testID="leave-apply-type-select"
                value={values.leaveType}
              />

              <AppDatePicker
                disabled={isSubmitting}
                error={dateError}
                label="Start Date"
                minimumDate={todayDate}
                onChange={nextDate => {
                  setStartDate(nextDate);
                  if (
                    nextDate &&
                    endDate &&
                    getLocalDateKey(endDate) < getLocalDateKey(nextDate)
                  ) {
                    setEndDate(nextDate);
                  }
                  setDateError(undefined);
                }}
                placeholder="Select start date"
                required
                testID="leave-apply-start-date-picker"
                value={startDate}
              />

              <AppDatePicker
                disabled={isSubmitting}
                error={dateError}
                label="End Date"
                minimumDate={startDate ?? todayDate}
                onChange={nextDate => {
                  setEndDate(nextDate);
                  setDateError(undefined);
                }}
                placeholder="Select end date"
                required
                testID="leave-apply-end-date-picker"
                value={endDate}
              />

              <AppSelect
                disabled={isSubmitting}
                label="Day Type"
                onChange={nextVal => {
                  if (nextVal) {
                    setFieldValue('dayType', nextVal);
                  }
                }}
                options={dayTypeOptions}
                required
                testID="leave-apply-day-type-select"
                value={values.dayType}
              />

              {values.dayType === 'HALF_DAY' ? (
                <AppSelect
                  disabled={isSubmitting}
                  label="Half Day Session"
                  onChange={nextVal => {
                    if (nextVal) {
                      setFieldValue('halfDaySession', nextVal);
                    }
                  }}
                  options={halfDayOptions}
                  required
                  testID="leave-apply-half-session-select"
                  value={values.halfDaySession}
                />
              ) : null}

              <View
                style={
                  totalDays > 0
                    ? styles.durationBannerValid
                    : styles.durationBannerInvalid
                }
                testID="leave-apply-duration-banner"
              >
                <View style={styles.flexText}>
                  <AppText
                    color={totalDays > 0 ? 'success' : 'error'}
                    variant="bodySmall"
                    weight="bold"
                  >
                    Calculated Duration
                  </AppText>
                  {values.dayType === 'HALF_DAY' && totalDays > 0 ? (
                    <AppText color="textSecondary" variant="caption">
                      {sameDay
                        ? `Half Day: ${values.halfDaySession === 'FIRST_HALF' ? 'First Half (Morning)' : 'Second Half (Afternoon)'}`
                        : `Includes half-day session on ${formatDisplayDate(endDate)}`}
                    </AppText>
                  ) : null}
                </View>
                <AppBadge
                  label={
                    totalDays > 0
                      ? `${totalDays} ${totalDays === 1 ? 'Day' : 'Days'}`
                      : 'Invalid Dates'
                  }
                  variant={totalDays > 0 ? 'success' : 'error'}
                />
              </View>

              <AppInput
                disabled={isSubmitting}
                error={reasonError}
                label="Reason for Leave"
                multiline
                numberOfLines={3}
                onBlur={() => setFieldTouched('reason', true)}
                onChangeText={text => setFieldValue('reason', text)}
                placeholder="Enter reason for leave..."
                required
                testID="leave-apply-reason-input"
                value={values.reason}
              />
            </View>
          );
        }}
      </Formik>
    </AppModal>
  );
}

interface RejectLeaveFormValues {
  rejectionReason: string;
}

const rejectLeaveSchema = Yup.object({
  rejectionReason: Yup.string()
    .trim()
    .required('Rejection reason is required.'),
});

export interface RejectLeaveModalProps {
  visible: boolean;
  leave: LeaveRecord | null;
  onClose: () => void;
  onSuccess: (message?: string) => void;
}

export function RejectLeaveModal({
  visible,
  leave,
  onClose,
  onSuccess,
}: RejectLeaveModalProps) {
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const submitRef = React.useRef<(() => void) | null>(null);
  const resetRejectFormRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    if (visible) {
      setApiError(null);
      setIsSubmitting(false);
      resetRejectFormRef.current?.();
    }
  }, [visible, leave]);

  const handleSubmit = async (
    values: RejectLeaveFormValues,
    helpers: FormikHelpers<RejectLeaveFormValues>,
  ) => {
    const leaveId = getLeaveRecordId(leave);
    if (!leaveId) {
      helpers.setSubmitting(false);
      return;
    }

    setApiError(null);
    setIsSubmitting(true);
    try {
      const response = await rejectLeave(leaveId, {
        rejectionReason: values.rejectionReason.trim(),
      });
      helpers.resetForm();
      onSuccess(response.message?.trim());
      onClose();
    } catch (error) {
      setApiError(normalizeApiError(error).message);
    } finally {
      helpers.setSubmitting(false);
      setIsSubmitting(false);
    }
  };

  return (
    <AppModal
      closeOnBackButton={!isSubmitting}
      closeOnBackdropPress={!isSubmitting}
      description="Specify the justification for rejecting this leave request."
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isSubmitting}
            onPress={onClose}
            size="small"
            testID="leave-reject-cancel-button"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isSubmitting}
            loading={isSubmitting}
            onPress={() => submitRef.current?.()}
            size="small"
            testID="leave-reject-confirm-button"
            title="Reject Leave"
            variant="danger"
          />
        </View>
      }
      onClose={onClose}
      scrollable
      showCloseButton={!isSubmitting}
      size="medium"
      testID="reject-leave-modal"
      title="Reject Leave Request"
      visible={visible}
    >
      <Formik<RejectLeaveFormValues>
        enableReinitialize
        initialValues={{ rejectionReason: '' }}
        onSubmit={handleSubmit}
        validationSchema={rejectLeaveSchema}
      >
        {({
          values,
          errors,
          touched,
          submitCount,
          setFieldValue,
          setFieldTouched,
          handleSubmit: formikSubmit,
          resetForm,
        }) => {
          submitRef.current = formikSubmit;
          resetRejectFormRef.current = resetForm;
          const reasonError =
            touched.rejectionReason || submitCount > 0
              ? errors.rejectionReason
              : undefined;

          return (
            <View style={styles.modalBody}>
              {apiError ? (
                <AppAlert
                  message={apiError}
                  testID="leave-reject-error-alert"
                  variant="error"
                />
              ) : null}

              {leave ? (
                <View style={styles.detailPanel}>
                  <AppText color="textSecondary" variant="caption">
                    Employee Leave Request
                  </AppText>
                  <AppText color="primaryDark" variant="bodySmall" weight="bold">
                    {getLeaveEmployeeName(leave)} (
                    {getLeaveTypeMeta(leave.leaveType).label})
                  </AppText>
                  <AppText color="textSecondary" variant="caption">
                    {formatCalendarDisplayDate(leave.startDate)} →{' '}
                    {formatCalendarDisplayDate(leave.endDate)} ({leave.totalDays ?? 1}{' '}
                    {(leave.totalDays ?? 1) === 1 ? 'Day' : 'Days'}
                    {leave.isHalfDay
                      ? `, ${leave.halfDaySession === 'SECOND_HALF' ? '2nd Half' : '1st Half'}`
                      : ''}
                    )
                  </AppText>
                </View>
              ) : null}

              <AppInput
                disabled={isSubmitting}
                error={reasonError}
                label="Rejection Reason"
                multiline
                numberOfLines={4}
                onBlur={() => setFieldTouched('rejectionReason', true)}
                onChangeText={text => setFieldValue('rejectionReason', text)}
                placeholder="Provide the reason for rejecting this request..."
                required
                testID="leave-reject-reason-input"
                value={values.rejectionReason}
              />
            </View>
          );
        }}
      </Formik>
    </AppModal>
  );
}

export interface LeaveDetailsModalProps {
  visible: boolean;
  leave: LeaveRecord | null;
  canApprove?: boolean;
  canReject?: boolean;
  canCancel?: boolean;
  onApprove?: (leave: LeaveRecord) => void;
  onReject?: (leave: LeaveRecord) => void;
  onCancel?: (leave: LeaveRecord) => void;
  onClose: () => void;
}

export function LeaveDetailsModal({
  visible,
  leave,
  canApprove = false,
  canReject = false,
  canCancel = false,
  onApprove,
  onReject,
  onCancel,
  onClose,
}: LeaveDetailsModalProps) {
  if (!leave) {
    return null;
  }

  const statusLower = String(leave.status || '').toLowerCase();
  const totalDays = leave.totalDays ?? 1;
  const isMultiDayHalf =
    Boolean(leave.isHalfDay) &&
    getCalendarDateKey(leave.startDate) !== getCalendarDateKey(leave.endDate);

  return (
    <AppModal
      description="Read-only summary of the employee leave request and review history."
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            onPress={onClose}
            size="small"
            testID="leave-details-close-button"
            title="Close"
            variant="outline"
          />
          {canCancel && onCancel ? (
            <AppButton
              onPress={() => {
                onClose();
                onCancel(leave);
              }}
              size="small"
              testID="leave-details-cancel-button"
              title="Cancel Request"
              variant="outline"
            />
          ) : null}
          {canReject && onReject ? (
            <AppButton
              onPress={() => {
                onClose();
                onReject(leave);
              }}
              size="small"
              testID="leave-details-reject-button"
              title="Reject"
              variant="danger"
            />
          ) : null}
          {canApprove && onApprove ? (
            <AppButton
              onPress={() => {
                onClose();
                onApprove(leave);
              }}
              size="small"
              testID="leave-details-approve-button"
              title="Approve"
              variant="primary"
            />
          ) : null}
        </View>
      }
      onClose={onClose}
      scrollable
      size="large"
      testID="leave-details-modal"
      title="Leave Details"
      visible={visible}
    >
      <View style={styles.modalBody}>
        <View style={styles.detailPanel}>
          <View style={styles.rowBetweenWrap}>
            <View>
              <AppText color="textSecondary" variant="caption">
                Leave Status
              </AppText>
              <LeaveStatusBadge status={leave.status} />
            </View>
            <LeaveTypeBadge leaveType={leave.leaveType} />
          </View>
        </View>

        <View style={styles.pairGrid}>
          <View style={styles.pairTile}>
            <AppText color="textSecondary" variant="caption">
              Employee
            </AppText>
            <AppText color="primaryDark" variant="bodySmall" weight="bold">
              {getLeaveEmployeeName(leave)}
            </AppText>
            <AppText color="textSecondary" variant="caption">
              {getLeaveEmployeeMeta(leave)}
            </AppText>
          </View>

          <View style={styles.pairTile}>
            <AppText color="textSecondary" variant="caption">
              Duration
            </AppText>
            <AppText color="primaryDark" variant="bodySmall" weight="bold">
              {totalDays} {totalDays === 1 ? 'Day' : 'Days'}
              {leave.isHalfDay
                ? ` (${leave.halfDaySession === 'SECOND_HALF' ? '2nd Half' : '1st Half'})`
                : ''}
            </AppText>
            <AppText color="textSecondary" variant="caption">
              {formatCalendarDisplayDate(leave.startDate)} →{' '}
              {formatCalendarDisplayDate(leave.endDate)}
            </AppText>
            {isMultiDayHalf ? (
              <AppText color="textSecondary" variant="caption">
                {`Half day applies on end date (${formatCalendarDisplayDate(leave.endDate)})`}
              </AppText>
            ) : null}
          </View>
        </View>

        <View style={styles.noteBox}>
          <AppText color="textSecondary" variant="caption">
            Reason for Leave
          </AppText>
          <AppText color="textPrimary" variant="bodySmall">
            {leave.reason || '—'}
          </AppText>
        </View>

        {statusLower === 'approved' ? (
          <View style={styles.auditBoxSuccess}>
            <AppText color="success" variant="caption" weight="bold">
              APPROVAL DETAILS
            </AppText>
            <AppText color="textPrimary" variant="bodySmall">
              Approved by {leave.approvedBy?.name || 'Administrator'} on{' '}
              {formatDateTimeDisplay(leave.approvedAt)}
            </AppText>
          </View>
        ) : null}

        {statusLower === 'rejected' ? (
          <View style={styles.auditBoxError}>
            <AppText color="error" variant="caption" weight="bold">
              REJECTION DETAILS
            </AppText>
            <AppText color="textPrimary" variant="bodySmall">
              Rejected by {leave.rejectedBy?.name || 'Authorized Approver'} on{' '}
              {formatDateTimeDisplay(leave.rejectedAt)}
            </AppText>
            <AppText color="error" variant="bodySmall">
              Reason: &ldquo;{leave.rejectionReason || 'No reason provided'}&rdquo;
            </AppText>
          </View>
        ) : null}

        {statusLower === 'cancelled' ? (
          <View style={styles.auditBoxNeutral}>
            <AppText color="textSecondary" variant="caption" weight="bold">
              CANCELLATION DETAILS
            </AppText>
            <AppText color="textPrimary" variant="bodySmall">
              Cancelled by {leave.cancelledBy?.name || 'Requester'} on{' '}
              {formatDateTimeDisplay(leave.cancelledAt)}
            </AppText>
          </View>
        ) : null}

        <View style={styles.rowBetweenWrap}>
          <AppText color="textSecondary" variant="caption">
            Requested: {formatDateTimeDisplay(leave.createdAt)}
          </AppText>
          <AppText color="textSecondary" variant="caption">
            Ref: {getLeaveRecordId(leave)}
          </AppText>
        </View>
      </View>
    </AppModal>
  );
}

export interface ConfirmLeaveActionModalProps {
  visible: boolean;
  leave: LeaveRecord | null;
  onClose: () => void;
  onSuccess: (message?: string) => void;
}

export function ApproveLeaveModal({
  visible,
  leave,
  onClose,
  onSuccess,
}: ConfirmLeaveActionModalProps) {
  const [submitting, setSubmitting] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (visible) {
      setSubmitting(false);
      setApiError(null);
    }
  }, [visible]);

  const handleConfirm = async () => {
    const leaveId = getLeaveRecordId(leave);
    if (!leaveId) return;
    setSubmitting(true);
    setApiError(null);
    try {
      const response = await approveLeave(leaveId);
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
      closeOnBackButton={!submitting}
      closeOnBackdropPress={!submitting}
      description={`Approve the ${getLeaveTypeMeta(leave?.leaveType).label} request for ${getLeaveEmployeeName(leave)} (${formatCalendarDisplayDate(leave?.startDate)} → ${formatCalendarDisplayDate(leave?.endDate)}, ${leave?.totalDays ?? 1} ${(leave?.totalDays ?? 1) === 1 ? 'Day' : 'Days'})?`}
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={submitting}
            onPress={onClose}
            size="small"
            testID="leave-approve-cancel-button"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={submitting}
            loading={submitting}
            onPress={handleConfirm}
            size="small"
            testID="leave-approve-confirm-button"
            title="Approve Leave"
            variant="primary"
          />
        </View>
      }
      onClose={onClose}
      showCloseButton={!submitting}
      size="small"
      testID="approve-leave-modal"
      title="Approve Leave Request"
      visible={visible}
    >
      {apiError ? (
        <AppAlert
          message={apiError}
          testID="leave-approve-error-alert"
          variant="error"
        />
      ) : null}
    </AppModal>
  );
}

export function CancelLeaveModal({
  visible,
  leave,
  onClose,
  onSuccess,
}: ConfirmLeaveActionModalProps) {
  const [submitting, setSubmitting] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (visible) {
      setSubmitting(false);
      setApiError(null);
    }
  }, [visible]);

  const handleConfirm = async () => {
    const leaveId = getLeaveRecordId(leave);
    if (!leaveId) return;
    setSubmitting(true);
    setApiError(null);
    try {
      const response = await cancelLeave(leaveId);
      onSuccess(response.message?.trim());
      onClose();
    } catch (error) {
      setApiError(normalizeApiError(error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const isApproved = String(leave?.status || '').toLowerCase() === 'approved';
  const empName = getLeaveEmployeeName(leave);
  const dateRange = `${formatCalendarDisplayDate(leave?.startDate)} → ${formatCalendarDisplayDate(leave?.endDate)}`;

  return (
    <AppModal
      closeOnBackButton={!submitting}
      closeOnBackdropPress={!submitting}
      description={`Cancel ${empName}'s${isApproved ? ' approved' : ''} ${getLeaveTypeMeta(leave?.leaveType).label} (${dateRange}, ${leave?.totalDays ?? 1} ${(leave?.totalDays ?? 1) === 1 ? 'Day' : 'Days'})?`}
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={submitting}
            onPress={onClose}
            size="small"
            testID="leave-cancel-dismiss-button"
            title="Keep Request"
            variant="outline"
          />
          <AppButton
            disabled={submitting}
            loading={submitting}
            onPress={handleConfirm}
            size="small"
            testID="leave-cancel-confirm-button"
            title="Cancel Request"
            variant="danger"
          />
        </View>
      }
      onClose={onClose}
      showCloseButton={!submitting}
      size="small"
      testID="cancel-leave-modal"
      title="Cancel Leave Request"
      visible={visible}
    >
      {apiError ? (
        <AppAlert
          message={apiError}
          testID="leave-cancel-error-alert"
          variant="error"
        />
      ) : null}
    </AppModal>
  );
}
