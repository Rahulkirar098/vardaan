import { useEffect, useState } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { CalendarMonthRounded } from '@mui/icons-material';
import { AppCheckbox, AppInput } from '../../../components/common';
import { ConfirmDialog } from '../../../components/common';
import { Modal } from '../../../components/common';
import {
  createPosition,
  normalizeApiError,
  updatePosition,
} from '../../../services/api';
import { ScheduleEditor } from './components';
import {
  AVAILABLE_MODULES,
  DEFAULT_SCHEDULE,
  normalizeScheduleForState,
  positionStyles as sx,
} from './style';

const buildInitialForm = (position) => ({
  name: position?.name || '',
  defaultModules: position ? position.defaultModules || [] : ['hrms'],
  rosterEligible: Boolean(position?.rosterEligible),
  workSchedule: position?.rosterEligible
    ? null
    : normalizeScheduleForState(position?.workSchedule || DEFAULT_SCHEDULE),
});

function PositionFormModal({
  mode,
  open,
  position = null,
  onClose,
  onSuccess,
}) {
  const isCreate = mode === 'create';
  const [formData, setFormData] = useState(() =>
    buildInitialForm(isCreate ? null : position),
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setFormData(buildInitialForm(isCreate ? null : position));
      setSubmitting(false);
      setError('');
    }
  }, [open, position, isCreate]);

  const toggleModuleSelection = (modKey) => {
    setFormData((prev) => {
      const current = prev.defaultModules || [];
      const exists = current.includes(modKey);
      return {
        ...prev,
        defaultModules: exists
          ? current.filter((k) => k !== modKey)
          : [...current, modKey],
      };
    });
  };

  const handleToggleRosterEligible = (targetState) => {
    setFormData((prev) => {
      const isEligible =
        typeof targetState === 'boolean' ? targetState : !prev.rosterEligible;
      return {
        ...prev,
        rosterEligible: isEligible,
        workSchedule: isEligible
          ? null
          : prev.workSchedule || normalizeScheduleForState(DEFAULT_SCHEDULE),
      };
    });
  };

  const handleSubmit = async () => {
    setError('');
    if (!formData.name.trim()) {
      setError('Position name is required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: formData.name.trim(),
        defaultModules: formData.defaultModules || [],
        rosterEligible: Boolean(formData.rosterEligible),
        workSchedule: formData.rosterEligible
          ? null
          : formData.workSchedule || DEFAULT_SCHEDULE,
      };

      if (isCreate) {
        await createPosition(payload);
        onSuccess('Position created successfully');
      } else {
        await updatePosition(position._id, payload);
        onSuccess('Position updated successfully');
      }
      onClose();
    } catch (err) {
      setError(
        normalizeApiError(err).message ||
          (isCreate
            ? 'Failed to create position'
            : 'Failed to update position'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => !submitting && onClose()}
      title={isCreate ? 'Add New Position' : 'Edit Position'}
      submitLabel={isCreate ? 'Add Position' : 'Save Changes'}
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
      disableSubmit={!formData.name.trim()}
    >
      <Stack spacing={2.5}>
        <AppInput
          fullWidth
          label="Position Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g. Senior Cardiologist, HR Manager"
          required
          autoFocus
        />

        <Box>
          <Typography variant="subtitle2" fontWeight={700} gutterBottom>
            Default Module Access
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={sx.scheduleSectionSubtitle}
          >
            Employees invited with this position will automatically receive
            access to these modules upon joining.
          </Typography>
          <Stack spacing={1}>
            {AVAILABLE_MODULES.map((mod) => {
              const isChecked = formData.defaultModules?.includes(mod.key);
              return (
                <Paper
                  key={mod.key}
                  variant="outlined"
                  onClick={() => toggleModuleSelection(mod.key)}
                  sx={sx.optionCard(isChecked)}
                >
                  <AppCheckbox
                    checked={isChecked}
                    onChange={() => toggleModuleSelection(mod.key)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <Box>
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      color="text.primary"
                    >
                      {mod.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {mod.description}
                    </Typography>
                  </Box>
                </Paper>
              );
            })}
          </Stack>
        </Box>

        <Paper
          variant="outlined"
          onClick={() => handleToggleRosterEligible(!formData.rosterEligible)}
          sx={sx.optionCard(Boolean(formData.rosterEligible))}
        >
          <AppCheckbox
            checked={Boolean(formData.rosterEligible)}
            onChange={(e) => handleToggleRosterEligible(e.target.checked)}
            onClick={(e) => e.stopPropagation()}
          />
          <Box>
            <Typography variant="body2" fontWeight={600} color="text.primary">
              Roster Eligible
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Allow employees with this position to be assigned to hospital duty
              rosters.
            </Typography>
          </Box>
        </Paper>

        {formData.rosterEligible ? (
          <Paper variant="outlined" sx={sx.rosterModelNotice}>
            <Box sx={{ color: 'primary.main', mt: 0.25, display: 'flex' }}>
              <CalendarMonthRounded fontSize="small" />
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                Roster Employment Model Active
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mt: 0.5, lineHeight: 1.4 }}
              >
                Roster-eligible employees receive their expected work schedule
                through hospital duty roster assignments. Normal employment
                working days and shift timings are not applicable for this
                position.
              </Typography>
            </Box>
          </Paper>
        ) : (
          <Box>
            <Typography
              variant="subtitle2"
              fontWeight={700}
              gutterBottom
              sx={sx.scheduleSectionTitle}
            >
              Normal Employment Work Schedule & Shift Timing
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={sx.scheduleSectionSubtitle}
            >
              Configure working days and shift timings (start and end times) for
              employees in this position when not assigned to duty rosters.
            </Typography>
            <ScheduleEditor
              value={
                formData.workSchedule ||
                normalizeScheduleForState(DEFAULT_SCHEDULE)
              }
              onChange={(sched) =>
                setFormData((prev) => ({ ...prev, workSchedule: sched }))
              }
            />
          </Box>
        )}
      </Stack>
    </Modal>
  );
}

export function CreatePositionModal(props) {
  return <PositionFormModal {...props} mode="create" />;
}

export function EditPositionModal(props) {
  return <PositionFormModal {...props} mode="edit" />;
}

export function PositionStatusConfirmDialog({
  position,
  submitting,
  onConfirm,
  onCancel,
}) {
  const isActive = position?.status === 'active';
  return (
    <ConfirmDialog
      open={Boolean(position)}
      title={isActive ? 'Deactivate Position?' : 'Activate Position?'}
      message={`Are you sure you want to ${isActive ? 'deactivate' : 'activate'} the position "${position?.name}"?`}
      confirmText={isActive ? 'Deactivate' : 'Activate'}
      cancelText="Cancel"
      onConfirm={onConfirm}
      onCancel={onCancel}
      loading={submitting}
      destructive={isActive}
    />
  );
}
