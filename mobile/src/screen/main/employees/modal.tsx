import React from 'react';
import { View } from 'react-native';
import { Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import {
  AppAlert,
  AppAvatar,
  AppButton,
  AppDatePicker,
  AppDivider,
  AppInput,
  AppModal,
  AppSelect,
  AppText,
} from '../../../components/common';
import type { User } from '../../../redux';
import {
  cancelInvitation,
  inviteEmployee,
  normalizeApiError,
  resendInvitation,
  updateEmployee,
  updateEmployeeStatus,
  type EmployeeRecord,
  type InvitationRecord,
  type PositionRecord,
  type UpdateEmployeePayload,
} from '../../../services/api';
import {
  formatDisplayDate,
  getLocalDateKey,
  hasPermission,
  PERMISSIONS,
} from '../../../utils';
import {
  EMAIL_REGEX,
  EmployeeStatusBadge,
  GENDER_OPTIONS,
  getEmployeeFullName,
} from './components';
import styles from './styles';

const parseDateValue = (value?: string | null): Date | null => {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

interface InviteEmployeeFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  employeeId: string;
  positionId: string;
  gender: string;
}

const inviteEmployeeSchema = Yup.object({
  firstName: Yup.string().trim().required('First name is required.'),
  lastName: Yup.string().trim().required('Last name is required.'),
  email: Yup.string()
    .trim()
    .required('Email is required.')
    .matches(EMAIL_REGEX, 'Please enter a valid email address.'),
  phone: Yup.string().trim(),
  employeeId: Yup.string().trim(),
  positionId: Yup.string().trim().required('Position is required.'),
  gender: Yup.string(),
});

export interface InviteEmployeeModalProps {
  visible: boolean;
  positions: readonly PositionRecord[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function InviteEmployeeModal({
  visible,
  positions,
  onClose,
  onSuccess,
}: InviteEmployeeModalProps) {
  const [dateOfJoining, setDateOfJoining] = React.useState<Date | null>(null);
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [isFormSubmitting, setIsFormSubmitting] = React.useState(false);
  const isSubmittingRef = React.useRef(false);
  const submitRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    if (visible) {
      setDateOfJoining(null);
      setApiError(null);
      setIsFormSubmitting(false);
      isSubmittingRef.current = false;
    }
  }, [visible]);

  const positionOptions = React.useMemo(
    () =>
      positions.map(pos => ({
        label: pos.name,
        value: pos._id,
      })),
    [positions],
  );

  const handleFormSubmit = async (
    values: InviteEmployeeFormValues,
    helpers: FormikHelpers<InviteEmployeeFormValues>,
  ) => {
    if (isSubmittingRef.current) {
      helpers.setSubmitting(false);
      return;
    }

    isSubmittingRef.current = true;
    setIsFormSubmitting(true);
    setApiError(null);

    try {
      await inviteEmployee({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim() || undefined,
        gender: values.gender || undefined,
        positionId: values.positionId,
        dateOfJoining: dateOfJoining
          ? getLocalDateKey(dateOfJoining)
          : undefined,
        employeeId: values.employeeId.trim() || undefined,
      });

      helpers.resetForm();
      onClose();
      onSuccess('Invitation sent successfully.');
    } catch (error) {
      const normalized = normalizeApiError(error);
      setApiError(normalized.message);
    } finally {
      isSubmittingRef.current = false;
      setIsFormSubmitting(false);
      helpers.setSubmitting(false);
    }
  };

  return (
    <AppModal
      closeOnBackdropPress={!isFormSubmitting}
      closeOnBackButton={!isFormSubmitting}
      description="Send an onboarding invitation to a new employee."
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isFormSubmitting}
            onPress={onClose}
            size="small"
            testID="employee-invite-cancel"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isFormSubmitting}
            loading={isFormSubmitting}
            onPress={() => submitRef.current?.()}
            size="small"
            testID="employee-invite-submit"
            title="Send Invitation"
            variant="primary"
          />
        </View>
      }
      onClose={onClose}
      scrollable
      size="large"
      testID="employee-invite-modal"
      title="Invite Employee"
      visible={visible}
    >
      <Formik<InviteEmployeeFormValues>
        enableReinitialize
        initialValues={{
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          employeeId: '',
          positionId: '',
          gender: '',
        }}
        onSubmit={handleFormSubmit}
        validationSchema={inviteEmployeeSchema}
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
          submitRef.current = () => {
            handleSubmit();
          };

          const showError = (field: keyof InviteEmployeeFormValues) =>
            touched[field] || submitCount > 0 ? errors[field] : undefined;

          return (
            <View style={styles.modalFormBody}>
              {apiError ? (
                <AppAlert
                  message={apiError}
                  onDismiss={() => setApiError(null)}
                  testID="employee-invite-error-alert"
                  variant="error"
                />
              ) : null}

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('firstName')}
                label="First Name"
                onBlur={() => setFieldTouched('firstName', true)}
                onChangeText={text => setFieldValue('firstName', text)}
                placeholder="e.g. Rahul"
                required
                testID="employee-invite-first-name"
                value={values.firstName}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('lastName')}
                label="Last Name"
                onBlur={() => setFieldTouched('lastName', true)}
                onChangeText={text => setFieldValue('lastName', text)}
                placeholder="e.g. Sharma"
                required
                testID="employee-invite-last-name"
                value={values.lastName}
              />

              <AppInput
                autoCapitalize="none"
                disabled={isSubmitting || isFormSubmitting}
                error={showError('email')}
                label="Email Address"
                onBlur={() => setFieldTouched('email', true)}
                onChangeText={text => setFieldValue('email', text)}
                placeholder="e.g. rahul.sharma@hospital.com"
                required
                testID="employee-invite-email"
                type="email"
                value={values.email}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('phone')}
                label="Phone (optional)"
                onBlur={() => setFieldTouched('phone', true)}
                onChangeText={text => setFieldValue('phone', text)}
                placeholder="+91 98765 43210"
                testID="employee-invite-phone"
                type="phone"
                value={values.phone}
              />

              <AppInput
                autoCapitalize="characters"
                disabled={isSubmitting || isFormSubmitting}
                error={showError('employeeId')}
                label="Employee ID (optional)"
                onBlur={() => setFieldTouched('employeeId', true)}
                onChangeText={text => setFieldValue('employeeId', text)}
                placeholder="Auto-generated if blank"
                testID="employee-invite-emp-id"
                value={values.employeeId}
              />

              <AppSelect
                disabled={isSubmitting || isFormSubmitting}
                error={showError('positionId')}
                label="Position"
                onChange={nextVal => setFieldValue('positionId', nextVal ?? '')}
                options={positionOptions}
                placeholder="Select Position"
                required
                searchable
                testID="employee-invite-position"
                value={values.positionId}
              />

              <AppSelect
                disabled={isSubmitting || isFormSubmitting}
                error={showError('gender')}
                label="Gender (optional)"
                onChange={nextVal => setFieldValue('gender', nextVal ?? '')}
                options={GENDER_OPTIONS}
                placeholder="Select Gender"
                testID="employee-invite-gender"
                value={values.gender}
              />

              <View style={styles.dateClearRow}>
                <View style={styles.datePickerFlex}>
                  <AppDatePicker
                    disabled={isSubmitting || isFormSubmitting}
                    label="Date of Joining (optional)"
                    onChange={setDateOfJoining}
                    placeholder="Select joining date"
                    testID="employee-invite-doj"
                    value={dateOfJoining}
                  />
                </View>
                {dateOfJoining ? (
                  <AppButton
                    disabled={isSubmitting || isFormSubmitting}
                    onPress={() => setDateOfJoining(null)}
                    size="small"
                    testID="employee-invite-doj-clear"
                    title="Clear"
                    variant="outline"
                  />
                ) : null}
              </View>
            </View>
          );
        }}
      </Formik>
    </AppModal>
  );
}

interface EditEmployeeFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  positionId: string;
}

const editEmployeeSchema = Yup.object({
  firstName: Yup.string().trim().required('First name is required.'),
  lastName: Yup.string().trim().required('Last name is required.'),
  email: Yup.string()
    .trim()
    .required('Email is required.')
    .matches(EMAIL_REGEX, 'Please enter a valid email address.'),
  phone: Yup.string().trim(),
  gender: Yup.string(),
  positionId: Yup.string(),
});

export interface EditEmployeeModalProps {
  visible: boolean;
  employee: EmployeeRecord | null;
  positions: readonly PositionRecord[];
  currentUser: User | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function EditEmployeeModal({
  visible,
  employee,
  positions,
  currentUser,
  onClose,
  onSuccess,
}: EditEmployeeModalProps) {
  const [dateOfJoining, setDateOfJoining] = React.useState<Date | null>(null);
  const [lastWorkingDay, setLastWorkingDay] = React.useState<Date | null>(null);
  const [dateError, setDateError] = React.useState<string | null>(null);
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [isFormSubmitting, setIsFormSubmitting] = React.useState(false);
  const isSubmittingRef = React.useRef(false);
  const submitRef = React.useRef<(() => void) | null>(null);

  const hasPositionUpdate = hasPermission(
    PERMISSIONS.EMPLOYEE_POSITION_UPDATE,
    currentUser?.role,
    currentUser?.permissions,
  );

  React.useEffect(() => {
    if (visible && employee) {
      setDateOfJoining(parseDateValue(employee.dateOfJoining));
      setLastWorkingDay(parseDateValue(employee.lastWorkingDay));
      setDateError(null);
      setApiError(null);
      setIsFormSubmitting(false);
      isSubmittingRef.current = false;
    }
  }, [visible, employee]);

  const editPositionOptions = React.useMemo(() => {
    const base = [
      { label: 'None', value: '' },
      ...positions.map(p => ({ label: p.name, value: p._id })),
    ];
    if (
      employee?.positionId?._id &&
      !positions.some(p => p._id === employee.positionId?._id)
    ) {
      base.splice(1, 0, {
        label: `${employee.positionId.name} (Current)`,
        value: employee.positionId._id,
      });
    }
    return base;
  }, [employee, positions]);

  const initialValues = React.useMemo<EditEmployeeFormValues>(
    () => ({
      firstName: employee?.firstName || '',
      lastName: employee?.lastName || '',
      email: employee?.email || '',
      phone: employee?.phone || '',
      gender: employee?.gender || '',
      positionId: employee?.positionId?._id || '',
    }),
    [employee],
  );

  const handleFormSubmit = async (
    values: EditEmployeeFormValues,
    helpers: FormikHelpers<EditEmployeeFormValues>,
  ) => {
    if (!employee || isSubmittingRef.current) {
      helpers.setSubmitting(false);
      return;
    }

    const dojKey = dateOfJoining ? getLocalDateKey(dateOfJoining) : '';
    const lwdKey = lastWorkingDay ? getLocalDateKey(lastWorkingDay) : '';

    if (dojKey && lwdKey && lwdKey < dojKey) {
      setDateError('Last Working Day cannot be earlier than Date of Joining.');
      helpers.setSubmitting(false);
      return;
    }

    setDateError(null);
    setApiError(null);
    isSubmittingRef.current = true;
    setIsFormSubmitting(true);

    try {
      const payload: UpdateEmployeePayload = {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim() || undefined,
        gender: values.gender ? values.gender : null,
        dateOfJoining: dojKey || undefined,
        lastWorkingDay: lwdKey || null,
      };

      if (hasPositionUpdate && values.positionId) {
        payload.positionId = values.positionId;
      }

      await updateEmployee(employee._id, payload);
      onClose();
      onSuccess('Employee updated successfully.');
    } catch (error) {
      const normalized = normalizeApiError(error);
      setApiError(normalized.message);
    } finally {
      isSubmittingRef.current = false;
      setIsFormSubmitting(false);
      helpers.setSubmitting(false);
    }
  };

  return (
    <AppModal
      closeOnBackdropPress={!isFormSubmitting}
      closeOnBackButton={!isFormSubmitting}
      description="Update basic information for this employee."
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isFormSubmitting}
            onPress={onClose}
            size="small"
            testID="employee-edit-cancel"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isFormSubmitting}
            loading={isFormSubmitting}
            onPress={() => submitRef.current?.()}
            size="small"
            testID="employee-edit-submit"
            title="Save Changes"
            variant="primary"
          />
        </View>
      }
      onClose={onClose}
      scrollable
      size="large"
      testID="employee-edit-modal"
      title="Edit Employee"
      visible={visible}
    >
      <Formik<EditEmployeeFormValues>
        enableReinitialize
        initialValues={initialValues}
        onSubmit={handleFormSubmit}
        validationSchema={editEmployeeSchema}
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
          submitRef.current = () => {
            handleSubmit();
          };

          const showError = (field: keyof EditEmployeeFormValues) =>
            touched[field] || submitCount > 0 ? errors[field] : undefined;

          const readonlyPositionName =
            positions.find(p => p._id === values.positionId)?.name ||
            employee?.positionId?.name ||
            'None';

          return (
            <View style={styles.modalFormBody}>
              {apiError || dateError ? (
                <AppAlert
                  message={apiError || dateError}
                  onDismiss={() => {
                    setApiError(null);
                    setDateError(null);
                  }}
                  testID="employee-edit-error-alert"
                  variant="error"
                />
              ) : null}

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('firstName')}
                label="First Name"
                onBlur={() => setFieldTouched('firstName', true)}
                onChangeText={text => setFieldValue('firstName', text)}
                required
                testID="employee-edit-first-name"
                value={values.firstName}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('lastName')}
                label="Last Name"
                onBlur={() => setFieldTouched('lastName', true)}
                onChangeText={text => setFieldValue('lastName', text)}
                required
                testID="employee-edit-last-name"
                value={values.lastName}
              />

              <AppInput
                autoCapitalize="none"
                disabled={isSubmitting || isFormSubmitting}
                error={showError('email')}
                label="Email Address"
                onBlur={() => setFieldTouched('email', true)}
                onChangeText={text => setFieldValue('email', text)}
                required
                testID="employee-edit-email"
                type="email"
                value={values.email}
              />

              <AppInput
                disabled={isSubmitting || isFormSubmitting}
                error={showError('phone')}
                label="Phone"
                onBlur={() => setFieldTouched('phone', true)}
                onChangeText={text => setFieldValue('phone', text)}
                testID="employee-edit-phone"
                type="phone"
                value={values.phone}
              />

              {hasPositionUpdate ? (
                <AppSelect
                  disabled={isSubmitting || isFormSubmitting}
                  label="Position"
                  onChange={nextVal =>
                    setFieldValue('positionId', nextVal ?? '')
                  }
                  options={editPositionOptions}
                  searchable
                  testID="employee-edit-position-select"
                  value={values.positionId}
                />
              ) : (
                <AppInput
                  disabled
                  label="Position"
                  onChangeText={() => {}}
                  testID="employee-edit-position-readonly"
                  value={readonlyPositionName}
                />
              )}

              <AppSelect
                disabled={isSubmitting || isFormSubmitting}
                label="Gender"
                onChange={nextVal => setFieldValue('gender', nextVal ?? '')}
                options={GENDER_OPTIONS}
                placeholder="Select Gender"
                testID="employee-edit-gender"
                value={values.gender}
              />

              <AppDatePicker
                disabled={isSubmitting || isFormSubmitting}
                label="Date of Joining"
                onChange={nextDate => {
                  setDateOfJoining(nextDate);
                  setDateError(null);
                }}
                placeholder="Select joining date"
                testID="employee-edit-doj"
                value={dateOfJoining}
              />

              <View style={styles.dateClearRow}>
                <View style={styles.datePickerFlex}>
                  <AppDatePicker
                    disabled={isSubmitting || isFormSubmitting}
                    helperText={
                      lastWorkingDay
                        ? 'Inclusive employment end date'
                        : 'Not Set'
                    }
                    label="Last Working Day (LWD)"
                    onChange={nextDate => {
                      setLastWorkingDay(nextDate);
                      setDateError(null);
                    }}
                    placeholder="Select last working day"
                    testID="employee-edit-lwd"
                    value={lastWorkingDay}
                  />
                </View>
                {lastWorkingDay ? (
                  <AppButton
                    disabled={isSubmitting || isFormSubmitting}
                    onPress={() => {
                      setLastWorkingDay(null);
                      setDateError(null);
                    }}
                    size="small"
                    testID="employee-edit-lwd-clear"
                    title="Clear"
                    variant="outline"
                  />
                ) : null}
              </View>
            </View>
          );
        }}
      </Formik>
    </AppModal>
  );
}

export interface EmployeeDetailsModalProps {
  visible: boolean;
  employee: EmployeeRecord | null;
  onClose: () => void;
}

export function EmployeeDetailsModal({
  visible,
  employee,
  onClose,
}: EmployeeDetailsModalProps) {
  if (!employee) {
    return null;
  }

  const fullName = getEmployeeFullName(employee);
  const avatarUri =
    employee.avatarUrl || employee.avatar || employee.profileImage || null;

  const accountStatus = employee.userId
    ? employee.employmentStatus === 'INACTIVE'
      ? 'Disabled'
      : 'Active'
    : 'No Login';

  const detailRows = [
    { label: 'Employee ID', value: employee.employeeId || '—' },
    { label: 'Email', value: employee.email },
    { label: 'Phone', value: employee.phone || employee.userId?.phone || '—' },
    {
      label: 'Gender',
      value: employee.gender
        ? employee.gender.charAt(0).toUpperCase() + employee.gender.slice(1)
        : '—',
    },
    {
      label: 'Aadhar Card No',
      value: employee.userId?.aadharNumber || '—',
    },
    {
      label: 'Registration No',
      value: employee.userId?.registrationNumber || '—',
    },
    {
      label: 'Address',
      value: employee.userId?.address || '—',
    },
    { label: 'Position', value: employee.positionId?.name || '—' },
    {
      label: 'Date of Joining',
      value: employee.dateOfJoining
        ? formatDisplayDate(employee.dateOfJoining)
        : '—',
    },
    {
      label: 'Last Working Day',
      value: employee.lastWorkingDay
        ? formatDisplayDate(employee.lastWorkingDay)
        : 'Not Set',
    },
    { label: 'Employment Status', value: employee.employmentStatus },
    { label: 'Vardaan Account', value: accountStatus },
    { label: 'Role', value: employee.userId ? 'Employee' : '—' },
    {
      label: 'Modules',
      value: employee.userId?.modules?.length
        ? employee.userId.modules.join(', ')
        : '—',
    },
    {
      label: 'Permissions',
      value: employee.userId?.permissions?.length
        ? `${employee.userId.permissions.length} permissions`
        : '—',
    },
    ...(employee.createdBy
      ? [
          {
            label: 'Created By',
            value:
              typeof employee.createdBy === 'object'
                ? employee.createdBy.name || 'Admin'
                : 'Admin',
          },
        ]
      : []),
    {
      label: 'Created',
      value: employee.createdAt ? formatDisplayDate(employee.createdAt) : '—',
    },
  ];

  return (
    <AppModal
      description={`Profile information for ${fullName}`}
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            onPress={onClose}
            size="small"
            testID="employee-details-close"
            title="Close"
            variant="outline"
          />
        </View>
      }
      onClose={onClose}
      scrollable
      size="large"
      testID="employee-details-modal"
      title="Employee Details"
      visible={visible}
    >
      <View style={styles.modalFormBody}>
        <View style={styles.rowStartCenter}>
          <AppAvatar
            name={fullName}
            size="large"
            source={avatarUri ? { uri: avatarUri } : null}
          />
          <View style={styles.flexText}>
            <AppText color="textPrimary" variant="h3" weight="bold">
              {fullName}
            </AppText>
            <View style={styles.badgeRow}>
              <EmployeeStatusBadge status={employee.employmentStatus} />
            </View>
          </View>
        </View>

        <AppDivider />

        <View style={styles.detailList}>
          {detailRows.map(row => (
            <View key={row.label} style={styles.detailRow}>
              <AppText
                color="textSecondary"
                style={styles.detailLabel}
                variant="bodySmall"
                weight="medium"
              >
                {row.label}
              </AppText>
              <AppText
                color={row.value === 'Disabled' ? 'error' : 'textPrimary'}
                style={styles.detailValue}
                variant="bodySmall"
                weight="semibold"
              >
                {row.value}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </AppModal>
  );
}

export interface EmployeeStatusConfirmModalProps {
  visible: boolean;
  target: EmployeeRecord | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function EmployeeStatusConfirmModal({
  visible,
  target,
  onClose,
  onSuccess,
}: EmployeeStatusConfirmModalProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (visible) {
      setIsSubmitting(false);
      setApiError(null);
    }
  }, [visible, target?._id]);

  if (!target) {
    return null;
  }

  const isActive = target.employmentStatus === 'ACTIVE';
  const fullName = getEmployeeFullName(target);
  const nextStatus = isActive ? 'INACTIVE' : 'ACTIVE';

  const handleConfirm = async () => {
    if (isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    setApiError(null);

    try {
      await updateEmployeeStatus(target._id, nextStatus);
      onClose();
      onSuccess(
        `Employee ${isActive ? 'deactivated' : 'activated'} successfully.`,
      );
    } catch (error) {
      const normalized = normalizeApiError(error);
      setApiError(normalized.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppModal
      closeOnBackdropPress={!isSubmitting}
      closeOnBackButton={!isSubmitting}
      description={
        isActive
          ? `Are you sure you want to deactivate ${fullName}? Their login will also be disabled.`
          : `Are you sure you want to reactivate ${fullName}?`
      }
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isSubmitting}
            onPress={onClose}
            size="small"
            testID="employee-status-cancel"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isSubmitting}
            loading={isSubmitting}
            onPress={handleConfirm}
            size="small"
            testID="employee-status-confirm"
            title={isActive ? 'Deactivate' : 'Activate'}
            variant={isActive ? 'danger' : 'primary'}
          />
        </View>
      }
      onClose={onClose}
      size="small"
      testID="employee-status-modal"
      title={isActive ? 'Deactivate Employee?' : 'Activate Employee?'}
      visible={visible}
    >
      {apiError ? (
        <AppAlert
          message={apiError}
          onDismiss={() => setApiError(null)}
          variant="error"
        />
      ) : null}
    </AppModal>
  );
}

export interface InvitationActionConfirmModalProps {
  visible: boolean;
  action: 'resend' | 'cancel' | null;
  target: InvitationRecord | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function InvitationActionConfirmModal({
  visible,
  action,
  target,
  onClose,
  onSuccess,
}: InvitationActionConfirmModalProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [apiError, setApiError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (visible) {
      setIsSubmitting(false);
      setApiError(null);
    }
  }, [visible, target?._id, action]);

  if (!target || !action) {
    return null;
  }

  const isCancel = action === 'cancel';

  const handleConfirm = async () => {
    if (isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    setApiError(null);

    try {
      if (isCancel) {
        await cancelInvitation(target._id);
        onClose();
        onSuccess('Invitation cancelled successfully.');
      } else {
        await resendInvitation(target._id);
        onClose();
        onSuccess('Invitation resent successfully.');
      }
    } catch (error) {
      const normalized = normalizeApiError(error);
      setApiError(normalized.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppModal
      closeOnBackdropPress={!isSubmitting}
      closeOnBackButton={!isSubmitting}
      description={
        isCancel
          ? 'Cancel this invitation? The employee will no longer be able to use the current invitation link.'
          : `Resend invitation to ${target.email}?`
      }
      footer={
        <View style={styles.modalFooter}>
          <AppButton
            disabled={isSubmitting}
            onPress={onClose}
            size="small"
            testID="invitation-action-dismiss"
            title="Cancel"
            variant="outline"
          />
          <AppButton
            disabled={isSubmitting}
            loading={isSubmitting}
            onPress={handleConfirm}
            size="small"
            testID="invitation-action-confirm"
            title={isCancel ? 'Cancel Invitation' : 'Resend Invitation'}
            variant={isCancel ? 'danger' : 'primary'}
          />
        </View>
      }
      onClose={onClose}
      size="small"
      testID="invitation-action-modal"
      title={isCancel ? 'Cancel Invitation?' : 'Resend Invitation?'}
      visible={visible}
    >
      {apiError ? (
        <AppAlert
          message={apiError}
          onDismiss={() => setApiError(null)}
          variant="error"
        />
      ) : null}
    </AppModal>
  );
}
