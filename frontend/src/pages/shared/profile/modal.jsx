import { useState } from 'react';
import {
  Box,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import {
  KeyRounded,
  LockResetRounded,
  PersonRounded,
  SaveRounded,
} from '@mui/icons-material';
import {
  changePassword,
  normalizeApiError,
  updateProfile,
} from '../../../services/api';
import { Modal } from '../../../components/common';
import { AppInput } from '../../../components/common';
import { useSnackbar } from '../../../theme/SnackbarProvider';
import { profileStyles as sx } from './style';

export function EditProfileModal({
  open,
  initialTab = 0,
  profile,
  onClose,
  onProfileUpdated,
  onPasswordChanged,
}) {
  const { showSnackbar } = useSnackbar();
  const [modalTab, setModalTab] = useState(initialTab);

  // Edit personal details form state
  const [editName, setEditName] = useState(profile?.name || '');
  const [editPhone, setEditPhone] = useState(profile?.phone || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [profileErrorMsg, setProfileErrorMsg] = useState('');

  // Change password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordErrorMsg, setPasswordErrorMsg] = useState('');

  const isSubmitting = updatingProfile || changingPassword;

  const handleClose = () => {
    if (isSubmitting) return;
    onClose();
  };

  const handleUpdateProfile = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!editName.trim()) {
      setProfileErrorMsg('Full name cannot be empty.');
      return;
    }

    const trimmedName = editName.trim();
    const trimmedPhone = editPhone.trim();

    try {
      setUpdatingProfile(true);
      setProfileErrorMsg('');

      const res = await updateProfile({
        name: trimmedName,
        phone: trimmedPhone,
      });

      const successMessage =
        res?.message || 'Profile details updated successfully.';

      if (trimmedName) {
        localStorage.setItem('userName', trimmedName);
      }

      onProfileUpdated?.(
        {
          ...res?.data,
          name: trimmedName,
          phone: trimmedPhone,
        },
        successMessage,
      );
      showSnackbar(successMessage, 'success');
      onClose();
    } catch (err) {
      setProfileErrorMsg(
        normalizeApiError(err).message || 'Unable to update profile.',
      );
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setPasswordErrorMsg('');

    if (newPassword.length < 6) {
      setPasswordErrorMsg('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordErrorMsg('New password and confirm password do not match.');
      return;
    }

    try {
      setChangingPassword(true);
      const res = await changePassword({
        currentPassword,
        newPassword,
      });

      const successMessage =
        res?.message || 'Password changed successfully.';

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onPasswordChanged?.(successMessage);
      showSnackbar(successMessage, 'success');
      onClose();
    } catch (err) {
      setPasswordErrorMsg(
        normalizeApiError(err).message || 'Failed to change password.',
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const activeError = modalTab === 0 ? profileErrorMsg : passwordErrorMsg;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit Profile"
      description="Update your account details or change your password."
      startIcon={modalTab === 0 ? SaveRounded : LockResetRounded}
      submitLabel={modalTab === 0 ? 'Save Details' : 'Update Password'}
      submittingLabel={modalTab === 0 ? 'Saving…' : 'Updating…'}
      cancelLabel="Close"
      submitting={isSubmitting}
      disableSubmit={
        modalTab === 1 && (!currentPassword || !newPassword)
      }
      error={activeError}
      onSubmit={modalTab === 0 ? handleUpdateProfile : handleChangePassword}
      maxWidth="sm"
    >
      <Box sx={sx.modalTabsWrap}>
        <Tabs
          value={modalTab}
          onChange={(_, v) => {
            if (!isSubmitting) {
              setModalTab(v);
            }
          }}
          sx={sx.modalTabs}
        >
          <Tab
            icon={<PersonRounded sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Personal Details"
          />
          <Tab
            icon={<KeyRounded sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Change Password"
          />
        </Tabs>
      </Box>

      {modalTab === 0 ? (
        <Stack spacing={2.5} sx={{ mt: 2 }}>
          <Box>
            <Typography variant="caption" sx={sx.modalLabel}>
              Full Name
            </Typography>
            <AppInput
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              fullWidth
              size="small"
              required
              disabled={updatingProfile}
              placeholder="e.g. Rahul Kirar"
              autoFocus
            />
          </Box>

          <Box>
            <Typography variant="caption" sx={sx.modalLabel}>
              Phone Number
            </Typography>
            <AppInput
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              fullWidth
              size="small"
              disabled={updatingProfile}
              placeholder="e.g. +91 98260 11223"
            />
          </Box>
        </Stack>
      ) : (
        <Stack spacing={2.5} sx={{ mt: 2 }}>
          <Box>
            <Typography variant="caption" sx={sx.modalLabel}>
              Current Password
            </Typography>
            <AppInput
              type="password"
              name="currentPassword"
              placeholder="Enter current password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              fullWidth
              size="small"
              disabled={changingPassword}
              required
            />
          </Box>

          <Box>
            <Typography variant="caption" sx={sx.modalLabel}>
              New Password
            </Typography>
            <AppInput
              type="password"
              name="newPassword"
              placeholder="Enter new password (min. 6 characters)"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              fullWidth
              size="small"
              disabled={changingPassword}
              required
              helperText="Minimum 6 characters"
            />
          </Box>

          <Box>
            <Typography variant="caption" sx={sx.modalLabel}>
              Confirm New Password
            </Typography>
            <AppInput
              type="password"
              name="confirmPassword"
              placeholder="Re-enter new password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              fullWidth
              size="small"
              disabled={changingPassword}
              required
            />
          </Box>
        </Stack>
      )}
    </Modal>
  );
}
