import { useEffect, useState } from 'react';
import {
  Box,
  Chip,
  Divider,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { CheckCircleOutlineRounded, SecurityRounded } from '@mui/icons-material';
import { AppButton, AppCheckbox } from '../../../components/common';
import InitialsAvatar from '../../../components/InitialsAvatar';
import Modal from '../../../components/Modal';
import accessManagementService from '../../../services/accessManagement.service';
import { colors } from '../../../theme/tokens';
import {
  accessStyles as sx,
  MODULE_OPTIONS,
  PERMISSION_GROUPS,
} from './style';

function PermissionOptionCard({ option, isChecked, onToggle }) {
  return (
    <Paper
      variant="outlined"
      onClick={() => onToggle(option.key)}
      sx={sx.optionCard(isChecked)}
    >
      <FormControlLabel
        control={
          <AppCheckbox
            checked={isChecked}
            onChange={() => onToggle(option.key)}
            onClick={(e) => e.stopPropagation()}
          />
        }
        label={
          <Box sx={{ ml: 0.5 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: colors.foreground }}>
              {option.label}
            </Typography>
            <FormHelperText sx={{ m: 0 }}>{option.description}</FormHelperText>
          </Box>
        }
        sx={{ width: '100%', m: 0 }}
      />
    </Paper>
  );
}

export function ManageAccessModal({ open, user, onClose, onSuccess }) {
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [selectedModules, setSelectedModules] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && user) {
      setSelectedPermissions(user.permissions || []);
      setSelectedModules(user.modules || ['core']);
      setError('');
      setSubmitting(false);
    }
  }, [open, user]);

  const togglePermission = (key) => {
    setSelectedPermissions((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key],
    );
  };

  const toggleModule = (key) => {
    setSelectedModules((prev) =>
      prev.includes(key) ? prev.filter((m) => m !== key) : [...prev, key],
    );
  };

  const selectAllPermissionsInGroup = (perms) => {
    const keys = perms.map((p) => p.key);
    setSelectedPermissions((prev) => [...new Set([...prev, ...keys])]);
  };

  const clearPermissionsInGroup = (perms) => {
    const keys = perms.map((p) => p.key);
    setSelectedPermissions((prev) => prev.filter((p) => !keys.includes(p)));
  };

  const handleSubmit = async () => {
    setError('');
    try {
      setSubmitting(true);
      await accessManagementService.updateUserAccess(user.id, {
        permissions: selectedPermissions,
        modules: selectedModules,
      });
      onSuccess(`Access updated successfully for ${user.name}`);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update user access.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Manage User Access"
      description={`Configure module access and system permissions for ${user.name}`}
      submitLabel="Save Access"
      submittingLabel="Saving..."
      onSubmit={handleSubmit}
      submitting={submitting}
      error={error}
      startIcon={SecurityRounded}
    >
      <Stack spacing={3}>
        {/* User Summary Card */}
        <Paper variant="outlined" sx={sx.userSummaryCard}>
          <Stack direction="row" spacing={2} alignItems="center">
            <InitialsAvatar name={user.name} sx={{ width: 44, height: 44 }} />
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: colors.foreground }}>
                {user.name}
              </Typography>
              <Typography variant="body2" sx={{ color: colors.secondaryText }}>
                {user.email} • {user.positionName || 'No Position'}
              </Typography>
            </Box>
            <Chip label="Employee" size="small" sx={sx.roleChip} />
          </Stack>
        </Paper>

        {/* Module Access Section */}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: colors.foreground }} gutterBottom>
            Module Access
          </Typography>
          <Typography variant="caption" sx={{ color: colors.secondaryText, mb: 1.5, display: 'block' }}>
            Grant this user access to business modules. Core Platform is automatically active.
          </Typography>
          <Stack spacing={1}>
            {MODULE_OPTIONS.map((mod) => {
              const isChecked = selectedModules.includes(mod.key);
              return (
                <Paper
                  key={mod.key}
                  variant="outlined"
                  onClick={() => toggleModule(mod.key)}
                  sx={sx.optionCard(isChecked)}
                >
                  <FormControlLabel
                    control={
                      <AppCheckbox
                        checked={isChecked}
                        onChange={() => toggleModule(mod.key)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    }
                    label={
                      <Box sx={{ ml: 0.5 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: colors.foreground }}>
                          {mod.label}
                        </Typography>
                        <FormHelperText sx={{ m: 0 }}>{mod.description}</FormHelperText>
                      </Box>
                    }
                    sx={{ width: '100%', m: 0 }}
                  />
                </Paper>
              );
            })}
          </Stack>
        </Box>

        <Divider />

        {/* Grouped Permissions Section */}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: colors.foreground }} gutterBottom>
            System Permissions
          </Typography>
          <Typography variant="caption" sx={{ color: colors.secondaryText, mb: 2, display: 'block' }}>
            Grant explicit granular permissions to this account.
          </Typography>

          <Stack spacing={2.5}>
            {PERMISSION_GROUPS.map((group) => {
              if (group.subsections) {
                return (
                  <Box key={group.title} sx={sx.groupBox}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: colors.foreground }}>
                      {group.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: colors.secondaryText, display: 'block', mb: 2 }}>
                      {group.description}
                    </Typography>

                    <Stack spacing={2}>
                      {group.subsections.map((sub) => {
                        const subKeys = sub.permissions.map((p) => p.key);
                        const allSelected = subKeys.every((k) =>
                          selectedPermissions.includes(k),
                        );

                        return (
                          <Box key={sub.title} sx={sx.subsectionBox}>
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="center"
                              mb={1}
                            >
                              <Box>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <Typography
                                    variant="caption"
                                    fontWeight={700}
                                    sx={sx.subsectionTitle(sub.isDefaultGroup)}
                                  >
                                    {sub.title}
                                  </Typography>
                                  {sub.isDefaultGroup && (
                                    <Chip
                                      label="Default Active"
                                      size="small"
                                      sx={sx.defaultChip}
                                    />
                                  )}
                                </Stack>
                                <Typography
                                  variant="caption"
                                  sx={{ color: colors.secondaryText, fontSize: '0.72rem' }}
                                >
                                  {sub.subtitle}
                                </Typography>
                              </Box>
                              {!sub.isDefaultGroup && (
                                <Stack direction="row" spacing={1}>
                                  <AppButton
                                    size="small"
                                    variant="text"
                                    onClick={() => selectAllPermissionsInGroup(sub.permissions)}
                                    disabled={allSelected}
                                  >
                                    Select All
                                  </AppButton>
                                  <AppButton
                                    size="small"
                                    variant="text"
                                    color="inherit"
                                    onClick={() => clearPermissionsInGroup(sub.permissions)}
                                  >
                                    Clear
                                  </AppButton>
                                </Stack>
                              )}
                            </Stack>

                            {sub.isDefaultGroup ? (
                              <Stack spacing={1}>
                                {sub.permissions.map((option) => (
                                  <Paper
                                    key={option.key}
                                    variant="outlined"
                                    sx={sx.defaultPermissionCard}
                                  >
                                    <Box>
                                      <Typography
                                        variant="body2"
                                        sx={{ fontWeight: 600, color: colors.foreground }}
                                      >
                                        {option.label}
                                      </Typography>
                                      <FormHelperText sx={{ m: 0 }}>
                                        {option.description}
                                      </FormHelperText>
                                    </Box>
                                    <CheckCircleOutlineRounded
                                      fontSize="small"
                                      sx={{ color: colors.status.success.main, flexShrink: 0 }}
                                    />
                                  </Paper>
                                ))}
                              </Stack>
                            ) : (
                              <FormGroup sx={{ gap: 1 }}>
                                {sub.permissions.map((option) => (
                                  <PermissionOptionCard
                                    key={option.key}
                                    option={option}
                                    isChecked={selectedPermissions.includes(option.key)}
                                    onToggle={togglePermission}
                                  />
                                ))}
                              </FormGroup>
                            )}
                          </Box>
                        );
                      })}
                    </Stack>
                  </Box>
                );
              }

              const groupKeys = group.permissions.map((p) => p.key);
              const allSelected = groupKeys.every((k) =>
                selectedPermissions.includes(k),
              );

              return (
                <Box key={group.title} sx={sx.groupBox}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={1}
                  >
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: colors.foreground }}>
                        {group.title}
                      </Typography>
                      <Typography variant="caption" sx={{ color: colors.secondaryText }}>
                        {group.description}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                      <AppButton
                        size="small"
                        variant="text"
                        onClick={() => selectAllPermissionsInGroup(group.permissions)}
                        disabled={allSelected}
                      >
                        Select All
                      </AppButton>
                      <AppButton
                        size="small"
                        variant="text"
                        color="inherit"
                        onClick={() => clearPermissionsInGroup(group.permissions)}
                      >
                        Clear
                      </AppButton>
                    </Stack>
                  </Stack>

                  <FormGroup sx={{ gap: 1 }}>
                    {group.permissions.map((option) => (
                      <PermissionOptionCard
                        key={option.key}
                        option={option}
                        isChecked={selectedPermissions.includes(option.key)}
                        onToggle={togglePermission}
                      />
                    ))}
                  </FormGroup>
                </Box>
              );
            })}
          </Stack>
        </Box>
      </Stack>
    </Modal>
  );
}
