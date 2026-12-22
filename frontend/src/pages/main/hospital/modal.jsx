import { useState } from 'react';
import { Stack } from '@mui/material';
import { AddBusinessRounded, EditRounded } from '@mui/icons-material';
import { AppInput, AppSelect } from '../../../components/common';
import { Modal } from '../../../components/common';
import {
  createHospital,
  normalizeApiError,
  updateHospital,
} from '../../../services/api';
import {
  hospitalStyles as sx,
  TIMEZONE_OPTIONS,
} from './styles';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const buildInitialForm = (hospital) => ({
  name: hospital?.name || '',
  code: hospital?.code || '',
  registrationNumber: hospital?.registrationNumber || '',
  timezone: hospital?.timezone || 'Asia/Kolkata',
  phone: hospital?.contact?.phone || '',
  email: hospital?.contact?.email || '',
  website: hospital?.contact?.website || '',
  addressLine1: hospital?.address?.addressLine1 || '',
  addressLine2: hospital?.address?.addressLine2 || '',
  city: hospital?.address?.city || '',
  state: hospital?.address?.state || '',
  country: hospital?.address?.country || 'India',
  pincode: hospital?.address?.pincode || '',
});

const buildHospitalPayload = (form) => ({
  name: form.name.trim(),
  code: form.code.trim(),
  registrationNumber: form.registrationNumber.trim() || null,
  timezone: form.timezone || 'Asia/Kolkata',
  contact: {
    phone: form.phone.trim(),
    email: form.email.trim(),
    website: form.website.trim() || null,
  },
  address: {
    addressLine1: form.addressLine1.trim(),
    addressLine2: form.addressLine2.trim() || null,
    city: form.city.trim(),
    state: form.state.trim(),
    country: form.country.trim() || 'India',
    pincode: form.pincode.trim(),
  },
});

function HospitalFormModal({
  mode,
  open,
  onClose,
  onSuccess,
  hospital = null,
}) {
  const isCreate = mode === 'create';
  const [form, setForm] = useState(() =>
    buildInitialForm(isCreate ? null : hospital),
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setError('');

    if (!form.name.trim()) {
      setError('Hospital name is required.');
      return;
    }
    if (!form.code.trim()) {
      setError('Hospital code is required.');
      return;
    }
    if (!form.timezone?.trim()) {
      setError('Hospital timezone is required.');
      return;
    }
    if (form.email.trim() && !EMAIL_REGEX.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (isCreate && !form.city.trim()) {
      setError('City is required.');
      return;
    }
    if (isCreate && !form.state.trim()) {
      setError('State is required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = buildHospitalPayload(form);
      const response = isCreate
        ? await createHospital(payload)
        : await updateHospital(hospital._id, payload);

      const fallbackMessage = isCreate
        ? 'Hospital created successfully.'
        : 'Hospital profile updated successfully.';
      const successMessage = response?.message || fallbackMessage;

      await onSuccess(response, successMessage);
      onClose();
    } catch (err) {
      setError(
        normalizeApiError(err).message ||
          (isCreate
            ? 'Unable to create hospital.'
            : 'Unable to update hospital.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isCreate ? 'Create Hospital' : 'Edit Hospital'}
      description={
        isCreate
          ? 'Add your hospital profile to start managing.'
          : 'Update your hospital profile details.'
      }
      submitLabel={isCreate ? 'Create Hospital' : 'Update Hospital'}
      submittingLabel={isCreate ? 'Creating...' : 'Updating...'}
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
      resetKey={resetKey}
      startIcon={isCreate ? AddBusinessRounded : EditRounded}
    >
      <Stack spacing={2.5} sx={sx.modalFormStack}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <AppInput
            label="Hospital Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <AppInput
            label="Hospital Code"
            name="code"
            value={form.code}
            onChange={handleChange}
            required
          />
        </Stack>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <AppInput
            label="Registration Number"
            name="registrationNumber"
            value={form.registrationNumber}
            onChange={handleChange}
          />
          <AppSelect
            label="Hospital Timezone"
            name="timezone"
            value={form.timezone || 'Asia/Kolkata'}
            onChange={handleChange}
            options={TIMEZONE_OPTIONS}
            required
          />
        </Stack>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <AppInput
            label="Phone"
            name="phone"
            value={form.phone}
            onChange={handleChange}
          />
          <AppInput
            label="Email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
          />
        </Stack>
        <AppInput
          label="Website"
          name="website"
          value={form.website}
          onChange={handleChange}
        />
        <AppInput
          label="Address Line 1"
          name="addressLine1"
          value={form.addressLine1}
          onChange={handleChange}
          multiline
          minRows={2}
        />
        <AppInput
          label="Address Line 2"
          name="addressLine2"
          value={form.addressLine2}
          onChange={handleChange}
        />
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <AppInput
            label="City"
            name="city"
            value={form.city}
            onChange={handleChange}
            required={isCreate}
          />
          <AppInput
            label="State"
            name="state"
            value={form.state}
            onChange={handleChange}
            required={isCreate}
          />
        </Stack>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <AppInput
            label="Country"
            name="country"
            value={form.country}
            onChange={handleChange}
          />
          <AppInput
            label="Pincode"
            name="pincode"
            value={form.pincode}
            onChange={handleChange}
          />
        </Stack>
      </Stack>
    </Modal>
  );
}

export function CreateHospitalModal(props) {
  if (!props.open) return null;
  return (
    <HospitalFormModal
      key={`create-${props.resetKey || 0}`}
      {...props}
      mode="create"
    />
  );
}

export function EditHospitalModal(props) {
  if (!props.open) return null;
  return (
    <HospitalFormModal
      key={`${props.hospital?._id || 'edit'}-${props.resetKey || 0}`}
      {...props}
      mode="edit"
    />
  );
}
