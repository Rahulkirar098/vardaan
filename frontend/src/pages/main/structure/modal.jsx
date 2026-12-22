import { useState } from 'react';
import { Stack } from '@mui/material';
import { AddRounded, EditRounded } from '@mui/icons-material';
import { AppInput } from '../../../components/common';
import { ConfirmDialog } from '../../../components/common';
import { Modal } from '../../../components/common';
import {
  createFloor,
  createRoom,
  normalizeApiError,
  updateFloor,
  updateRoom,
} from '../../../services/api';

const initialFloorForm = {
  name: '',
  floorNumber: '',
  code: '',
  description: '',
};

const initialRoomForm = {
  name: '',
  code: '',
  description: '',
};

function FloorFormModalContent({
  open,
  onClose,
  onSuccess,
  hospitalId,
  editFloor = null,
}) {
  const [form, setForm] = useState(() =>
    editFloor
      ? {
          name: editFloor.name || '',
          floorNumber:
            editFloor.floorNumber !== undefined
              ? String(editFloor.floorNumber)
              : '',
          code: editFloor.code || '',
          description: editFloor.description || '',
        }
      : initialFloorForm,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setError('');

    if (!form.name.trim()) {
      setError('Floor name is required.');
      return;
    }

    if (form.floorNumber === '' || isNaN(Number(form.floorNumber))) {
      setError('A valid floor number is required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: form.name.trim(),
        floorNumber: parseInt(form.floorNumber, 10),
        code: form.code.trim() || null,
        description: form.description.trim() || null,
      };

      if (editFloor) {
        await updateFloor(hospitalId, editFloor._id, payload);
        onSuccess('Floor updated successfully.');
      } else {
        await createFloor(hospitalId, payload);
        onSuccess('Floor created successfully.');
      }
    } catch (err) {
      setError(normalizeApiError(err).message || 'Unable to save floor.');
    } finally {
      setSubmitting(false);
    }
  };

  const isEdit = Boolean(editFloor);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Floor' : 'Add Floor'}
      description={
        isEdit
          ? 'Update the floor details for your hospital.'
          : 'Define a new floor level for your hospital structure.'
      }
      submitLabel={isEdit ? 'Save Changes' : 'Add Floor'}
      submittingLabel={isEdit ? 'Saving...' : 'Adding...'}
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
      startIcon={isEdit ? EditRounded : AddRounded}
    >
      <Stack spacing={2.5}>
        <AppInput
          label="Floor Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          placeholder="e.g. Ground Floor, 2nd Floor"
          fullWidth
        />
        <AppInput
          label="Floor Number"
          name="floorNumber"
          type="number"
          value={form.floorNumber}
          onChange={handleChange}
          required
          placeholder="e.g. 0, 1, 2, -1"
          helperText="Numeric representation (e.g. 0 for Ground Floor, -1 for Basement)"
          fullWidth
        />
        <AppInput
          label="Code"
          name="code"
          value={form.code}
          onChange={handleChange}
          placeholder="e.g. GF, F1, F2"
          fullWidth
        />
        <AppInput
          label="Description"
          name="description"
          value={form.description}
          onChange={handleChange}
          multiline
          minRows={3}
          placeholder="Optional notes or details about this floor"
          fullWidth
        />
      </Stack>
    </Modal>
  );
}

export function FloorFormModal(props) {
  if (!props.open) return null;
  return (
    <FloorFormModalContent
      key={props.editFloor?._id || 'new'}
      {...props}
    />
  );
}

function RoomFormModalContent({
  open,
  onClose,
  onSuccess,
  hospitalId,
  floorId,
  editRoom = null,
}) {
  const [form, setForm] = useState(() =>
    editRoom
      ? {
          name: editRoom.name || '',
          code: editRoom.code || '',
          description: editRoom.description || '',
        }
      : initialRoomForm,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setError('');

    if (!form.name.trim()) {
      setError('Room name is required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: form.name.trim(),
        code: form.code.trim() || null,
        description: form.description.trim() || null,
      };

      if (editRoom) {
        await updateRoom(hospitalId, floorId, editRoom._id, payload);
        onSuccess('Room updated successfully.');
      } else {
        await createRoom(hospitalId, floorId, payload);
        onSuccess('Room created successfully.');
      }
    } catch (err) {
      setError(normalizeApiError(err).message || 'Unable to save room.');
    } finally {
      setSubmitting(false);
    }
  };

  const isEdit = Boolean(editRoom);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Room' : 'Add Room'}
      description={
        isEdit
          ? 'Update the room or ward space details.'
          : 'Create a generic admin-named space on this floor (e.g. NICU, ICU, Emergency, Room 201).'
      }
      submitLabel={isEdit ? 'Save Changes' : 'Add Room'}
      submittingLabel={isEdit ? 'Saving...' : 'Adding...'}
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
      startIcon={isEdit ? EditRounded : AddRounded}
    >
      <Stack spacing={2.5}>
        <AppInput
          label="Room Name"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          placeholder="e.g. NICU, ICU, Emergency, Room 201"
          helperText="Enter any generic space or ward name (free text)"
          fullWidth
        />
        <AppInput
          label="Code"
          name="code"
          value={form.code}
          onChange={handleChange}
          placeholder="e.g. NICU-01, ICU-01, R201"
          fullWidth
        />
        <AppInput
          label="Description"
          name="description"
          value={form.description}
          onChange={handleChange}
          multiline
          minRows={3}
          placeholder="Optional room details or capacity notes"
          fullWidth
        />
      </Stack>
    </Modal>
  );
}

export function RoomFormModal(props) {
  if (!props.open) return null;
  return (
    <RoomFormModalContent
      key={props.editRoom?._id || 'new'}
      {...props}
    />
  );
}

export function DeactivateStructureDialog({
  kind,
  target,
  submitting,
  onConfirm,
  onClose,
}) {
  const isFloor = kind === 'floor';
  return (
    <ConfirmDialog
      open={Boolean(target)}
      onClose={onClose}
      title={isFloor ? 'Deactivate this floor?' : 'Deactivate this room?'}
      message={
        isFloor
          ? `Are you sure you want to deactivate "${target?.name}"? Floors with active rooms cannot be deactivated.`
          : `Are you sure you want to deactivate "${target?.name}"?`
      }
      confirmLabel="Deactivate"
      danger
      submitting={submitting}
      onConfirm={onConfirm}
    />
  );
}
