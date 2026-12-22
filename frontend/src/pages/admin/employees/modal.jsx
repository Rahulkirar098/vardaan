import { useEffect, useState } from 'react';
import { Box, Divider, Stack, Typography } from '@mui/material';
import { AddRounded, EditRounded, PersonRounded } from '@mui/icons-material';
import { AppButton, AppInput, AppSelect } from '../../../components/common';
import ConfirmDialog from '../../../components/ConfirmDialog';
import InitialsAvatar from '../../../components/InitialsAvatar';
import Modal from '../../../components/Modal';
import StatusBadge from '../../../components/StatusBadge';
import {
  inviteEmployee,
  normalizeApiError,
  updateEmployee,
} from '../../../services/api';
import { getTodayDateStr } from '../../../utils/dateUtils';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import {
  EMAIL_REGEX,
  formatEmployeeDate,
  GENDER_OPTIONS,
} from './components';
import { employeeStyles as sx } from './style';

export function InviteEmployeeModal({ open, onClose, onSuccess, positions = [] }) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: '',
    positionId: '',
    dateOfJoining: '',
    employeeId: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setForm({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      gender: '',
      positionId: '',
      dateOfJoining: '',
      employeeId: '',
    });
    setError('');
    setSubmitting(false);
  };

  useEffect(() => {
    if (open) {
      resetForm();
    }
  }, [open]);

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setError('');
    if (!form.firstName.trim()) {
      setError('First name is required.');
      return;
    }
    if (!form.lastName.trim()) {
      setError('Last name is required.');
      return;
    }
    if (!form.email.trim()) {
      setError('Email is required.');
      return;
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!form.positionId) {
      setError('Position is required.');
      return;
    }

    try {
      setSubmitting(true);
      await inviteEmployee({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        gender: form.gender || undefined,
        positionId: form.positionId,
        dateOfJoining: form.dateOfJoining || undefined,
        employeeId: form.employeeId.trim() || undefined,
      });
      onSuccess('Invitation sent successfully.');
      handleClose();
    } catch (err) {
      setError(
        normalizeApiError(err).message || 'Unable to send employee invitation.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Invite Employee"
      description="Send an onboarding invitation to a new employee."
      submitLabel="Send Invitation"
      submittingLabel="Sending..."
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
      startIcon={AddRounded}
    >
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <AppInput
            label="First Name"
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
            required
            fullWidth
            placeholder="e.g. Rahul"
            autoFocus
          />
          <AppInput
            label="Last Name"
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
            required
            fullWidth
            placeholder="e.g. Sharma"
          />
        </Stack>
        <AppInput
          label="Email Address"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
          fullWidth
          placeholder="e.g. rahul.sharma@hospital.com"
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <AppInput
            label="Phone (optional)"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            fullWidth
            placeholder="+91 98765 43210"
          />
          <AppInput
            label="Employee ID (optional)"
            name="employeeId"
            value={form.employeeId}
            onChange={handleChange}
            fullWidth
            placeholder="Auto-generated if blank"
          />
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <AppSelect
            label="Position *"
            name="positionId"
            value={form.positionId}
            onChange={handleChange}
            required
            fullWidth
            placeholder="Select Position"
            options={positions.map((p) => ({ value: p._id, label: p.name }))}
          />
          <AppSelect
            label="Gender (optional)"
            name="gender"
            value={form.gender}
            onChange={handleChange}
            fullWidth
            placeholder="Select Gender"
            options={GENDER_OPTIONS}
          />
        </Stack>
        <AppInput
          label="Date of Joining (optional)"
          name="dateOfJoining"
          type="date"
          value={form.dateOfJoining}
          onChange={handleChange}
          fullWidth
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Stack>
    </Modal>
  );
}

export function EditEmployeeModal({
  open,
  employee,
  onClose,
  onSuccess,
  positions,
  currentUser,
}) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    gender: '',
    positionId: '',
    dateOfJoining: '',
    lastWorkingDay: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const hasPositionUpdate = hasPermission(
    PERMISSIONS.EMPLOYEE_POSITION_UPDATE,
    currentUser?.role,
    currentUser?.permissions,
  );

  useEffect(() => {
    if (open && employee) {
      setForm({
        firstName: employee.firstName || '',
        lastName: employee.lastName || '',
        email: employee.email || '',
        phone: employee.phone || '',
        gender: employee.gender || '',
        positionId: employee.positionId?._id || employee.positionId || '',
        dateOfJoining: employee.dateOfJoining
          ? getTodayDateStr(employee.dateOfJoining)
          : '',
        lastWorkingDay: employee.lastWorkingDay
          ? getTodayDateStr(employee.lastWorkingDay)
          : '',
      });
      setError('');
      setSubmitting(false);
    }
  }, [open, employee]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setError('');
    if (!form.firstName.trim()) {
      setError('First name is required.');
      return;
    }
    if (!form.lastName.trim()) {
      setError('Last name is required.');
      return;
    }
    if (!form.email.trim()) {
      setError('Email is required.');
      return;
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (
      form.dateOfJoining &&
      form.lastWorkingDay &&
      form.lastWorkingDay < form.dateOfJoining
    ) {
      setError('Last Working Day cannot be earlier than Date of Joining.');
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        gender: form.gender ? form.gender : null,
        dateOfJoining: form.dateOfJoining || undefined,
        lastWorkingDay: form.lastWorkingDay ? form.lastWorkingDay : null,
      };

      if (hasPositionUpdate && form.positionId) {
        payload.positionId = form.positionId;
      }

      await updateEmployee(employee._id, payload);

      onSuccess('Employee updated successfully.');
      onClose();
    } catch (err) {
      setError(normalizeApiError(err).message || 'Unable to update employee.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit Employee"
      description="Update basic information for this employee."
      submitLabel="Save Changes"
      submittingLabel="Saving..."
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
      startIcon={EditRounded}
    >
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <AppInput
            label="First Name"
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
            required
            fullWidth
            autoFocus
          />
          <AppInput
            label="Last Name"
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
            required
            fullWidth
          />
        </Stack>
        <AppInput
          label="Email Address"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
          fullWidth
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <AppInput
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            fullWidth
          />
          {hasPositionUpdate ? (
            <AppSelect
              label="Position"
              name="positionId"
              value={form.positionId}
              onChange={handleChange}
              fullWidth
              options={[
                { value: '', label: 'None' },
                ...(employee?.positionId?._id &&
                !positions.some((p) => p._id === employee.positionId?._id)
                  ? [
                      {
                        value: employee.positionId._id,
                        label: `${employee.positionId.name} (Current)`,
                      },
                    ]
                  : []),
                ...positions.map((p) => ({ value: p._id, label: p.name })),
              ]}
            />
          ) : (
            <AppInput
              label="Position"
              name="positionId"
              value={
                positions.find((p) => p._id === form.positionId)?.name ||
                employee?.positionId?.name ||
                'None'
              }
              fullWidth
              disabled
            />
          )}
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <AppInput
            label="Date of Joining"
            name="dateOfJoining"
            type="date"
            value={form.dateOfJoining}
            onChange={handleChange}
            fullWidth
          />
          <AppSelect
            label="Gender"
            name="gender"
            value={form.gender}
            onChange={handleChange}
            fullWidth
            placeholder="Select Gender"
            options={GENDER_OPTIONS}
          />
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ flex: 1 }}
          >
            <AppInput
              label="Last Working Day (LWD)"
              name="lastWorkingDay"
              type="date"
              value={form.lastWorkingDay}
              onChange={handleChange}
              fullWidth
              helperText={
                form.lastWorkingDay
                  ? 'Inclusive employment end date'
                  : 'Not Set'
              }
            />
            {form.lastWorkingDay && (
              <AppButton
                variant="outlined"
                color="secondary"
                size="small"
                onClick={() =>
                  setForm((prev) => ({ ...prev, lastWorkingDay: '' }))
                }
                sx={sx.clearButton}
              >
                Clear
              </AppButton>
            )}
          </Stack>
        </Stack>
      </Stack>
    </Modal>
  );
}

export function EmployeeDetailsModal({ open, employee, onClose }) {
  if (!employee) return null;
  const fullName = `${employee.firstName} ${employee.lastName}`;

  const detailRows = [
    { label: 'Employee ID', value: employee.employeeId },
    { label: 'Email', value: employee.email },
    { label: 'Phone', value: employee.phone || '—' },
    {
      label: 'Gender',
      value: employee.gender
        ? employee.gender.charAt(0).toUpperCase() + employee.gender.slice(1)
        : '—',
    },
    { label: 'Position', value: employee.positionId?.name || '—' },
    {
      label: 'Date of Joining',
      value: formatEmployeeDate(employee.dateOfJoining),
    },
    {
      label: 'Last Working Day',
      value: employee.lastWorkingDay
        ? formatEmployeeDate(employee.lastWorkingDay)
        : 'Not Set',
    },
    { label: 'Employment Status', value: employee.employmentStatus },
    {
      label: 'Vardaan Account',
      value: employee.userId
        ? employee.employmentStatus === 'INACTIVE'
          ? 'Disabled'
          : 'Active'
        : 'No Login',
    },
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
    { label: 'Created', value: formatEmployeeDate(employee.createdAt) },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Employee Details"
      description={`Profile information for ${fullName}`}
      startIcon={PersonRounded}
      hideSubmit
      closeLabel="Close"
    >
      <Stack spacing={2.5}>
        <Stack direction="row" spacing={2} alignItems="center">
          <InitialsAvatar
            name={fullName}
            src={employee.avatarUrl || employee.avatar || employee.profileImage || null}
            sx={sx.detailsAvatar}
          />
          <Box>
            <Typography variant="h6" fontWeight={700}>
              {fullName}
            </Typography>
            <StatusBadge
              status={
                employee.employmentStatus === 'ACTIVE' ? 'active' : 'inactive'
              }
            />
          </Box>
        </Stack>
        <Divider />
        {detailRows.map(({ label, value }) => (
          <Stack
            key={label}
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography
              variant="body2"
              color="text.secondary"
              sx={sx.detailsLabel}
            >
              {label}
            </Typography>
            <Typography
              variant="body2"
              fontWeight={500}
              textAlign="right"
              color={value === 'Disabled' ? 'error' : 'text.primary'}
            >
              {value}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Modal>
  );
}

export function EmployeeStatusConfirmDialog({
  target,
  loading,
  onConfirm,
  onCancel,
}) {
  const isActive = target?.employmentStatus === 'ACTIVE';

  return (
    <ConfirmDialog
      open={Boolean(target)}
      title={isActive ? 'Deactivate Employee?' : 'Activate Employee?'}
      message={
        isActive
          ? `Are you sure you want to deactivate ${target?.firstName} ${target?.lastName}? Their login will also be disabled.`
          : `Are you sure you want to reactivate ${target?.firstName} ${target?.lastName}?`
      }
      confirmText={isActive ? 'Deactivate' : 'Activate'}
      cancelText="Cancel"
      loading={loading}
      destructive={isActive}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}

export function ResendInvitationDialog({
  target,
  loading,
  onConfirm,
  onCancel,
}) {
  return (
    <ConfirmDialog
      open={Boolean(target)}
      title="Resend Invitation?"
      message={target ? `Resend invitation to ${target.email}?` : ''}
      confirmText="Resend Invitation"
      cancelText="Cancel"
      loading={loading}
      onConfirm={onConfirm}
      onCancel={() => !loading && onCancel()}
    />
  );
}

export function CancelInvitationDialog({
  target,
  loading,
  onConfirm,
  onCancel,
}) {
  return (
    <ConfirmDialog
      open={Boolean(target)}
      title="Cancel Invitation?"
      message={
        target
          ? 'Cancel this invitation? The employee will no longer be able to use the current invitation link.'
          : ''
      }
      confirmText="Cancel Invitation"
      cancelText="Cancel"
      loading={loading}
      destructive
      onConfirm={onConfirm}
      onCancel={() => !loading && onCancel()}
    />
  );
}
