import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import {
  CloseRounded,
  KeyRounded,
  LockResetRounded,
  PersonRounded,
  SaveRounded,
} from '@mui/icons-material';
import auth from '../../../services/auth.service';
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
    e.preventDefault();
    if (!editName.trim()) {
      setProfileErrorMsg('Full name cannot be empty.');
      return;
    }

    const trimmedName = editName.trim();
    const trimmedPhone = editPhone.trim();

    try {
      setUpdatingProfile(true);
      setProfileErrorMsg('');

      const res = await auth.updateProfile({
        name: trimmedName,
        phone: trimmedPhone,
      });

      const successMessage =
        res?.data?.message || 'Profile details updated successfully.';

      if (trimmedName) {
        localStorage.setItem('userName', trimmedName);
      }

      onProfileUpdated?.(
        {
          ...res?.data?.data,
          name: trimmedName,
          phone: trimmedPhone,
        },
        successMessage,
      );
      showSnackbar(successMessage, 'success');
      onClose();
    } catch (err) {
      setProfileErrorMsg(
        err?.response?.data?.message || 'Unable to update profile.',
      );
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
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
      const res = await auth.changePassword({
        currentPassword,
        newPassword,
      });

      const successMessage =
        res?.data?.message || 'Password changed successfully.';

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onPasswordChanged?.(successMessage);
      showSnackbar(successMessage, 'success');
      onClose();
    } catch (err) {
      setPasswordErrorMsg(
        err?.response?.data?.message || 'Failed to change password.',
      );
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        backdrop: {
          onClick: handleClose,
        },
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
      PaperProps={{ sx: sx.dialogPaper }}
    >
      <DialogTitle sx={sx.dialogTitle}>
        <Box>
          <Typography variant="h6" sx={sx.dialogTitleText}>
            Edit Profile
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Update your account details or change your password.
          </Typography>
        </Box>
        <IconButton
          onClick={handleClose}
          size="small"
          disabled={isSubmitting}
        >
          <CloseRounded fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box sx={sx.dialogTabsBar}>
        <Tabs
          value={modalTab}
          onChange={(_, v) => {
            if (!isSubmitting) {
              setModalTab(v);
            }
          }}
          sx={sx.dialogTabs}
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

      <DialogContent sx={sx.dialogContent}>
        {modalTab === 0 && (
          <Box component="form" onSubmit={handleUpdateProfile}>
            {profileErrorMsg && (
              <Alert severity="error" sx={sx.modalAlert}>
                {profileErrorMsg}
              </Alert>
            )}

            <Stack spacing={2.5}>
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

              <Box sx={sx.modalActions}>
                <Button
                  variant="outlined"
                  onClick={handleClose}
                  disabled={updatingProfile}
                  sx={sx.modalCancelButton}
                >
                  Close
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveRounded />}
                  disabled={updatingProfile}
                  sx={sx.modalPrimaryButton}
                >
                  {updatingProfile ? 'Saving…' : 'Save Details'}
                </Button>
              </Box>
            </Stack>
          </Box>
        )}

        {modalTab === 1 && (
          <Box component="form" onSubmit={handleChangePassword}>
            {passwordErrorMsg && (
              <Alert severity="error" sx={sx.modalAlert}>
                {passwordErrorMsg}
              </Alert>
            )}

            <Stack spacing={2.5}>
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

              <Box sx={sx.modalActions}>
                <Button
                  variant="outlined"
                  onClick={handleClose}
                  disabled={changingPassword}
                  sx={sx.modalCancelButton}
                >
                  Close
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<LockResetRounded />}
                  disabled={
                    changingPassword || !currentPassword || !newPassword
                  }
                  sx={sx.modalPrimaryButton}
                >
                  {changingPassword ? 'Updating…' : 'Update Password'}
                </Button>
              </Box>
            </Stack>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}
