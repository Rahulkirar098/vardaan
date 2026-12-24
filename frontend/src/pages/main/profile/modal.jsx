import { useState } from 'react';
import {
  Box,
  Stack,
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

import { useSnackbar } from '../../../theme/useSnackbar';
import { profileStyles as sx } from './styles';
import {
  AppInput,
  AppTab,
  AppTabs,
  AppText,
  Modal,
} from '../../../components/common';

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
  const [editAadhar, setEditAadhar] = useState(profile?.aadharNumber || '');
  const [editRegistrationNo, setEditRegistrationNo] = useState(
    profile?.registrationNumber || '',
  );
  const [editAddress, setEditAddress] = useState(profile?.address || '');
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
    const cleanedAadhar = editAadhar.trim().replace(/[\s-]/g, '');
    const trimmedRegistrationNo = editRegistrationNo.trim();
    const trimmedAddress = editAddress.trim();

    if (cleanedAadhar && !/^\d{12}$/.test(cleanedAadhar)) {
      setProfileErrorMsg(
        'Aadhar card number must be a valid 12-digit number.',
      );
      return;
    }

    try {
      setUpdatingProfile(true);
      setProfileErrorMsg('');

      const res = await updateProfile({
        name: trimmedName,
        phone: trimmedPhone,
        aadharNumber: cleanedAadhar,
        registrationNumber: trimmedRegistrationNo,
        address: trimmedAddress,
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
          aadharNumber: cleanedAadhar || null,
          registrationNumber: trimmedRegistrationNo || null,
          address: trimmedAddress || null,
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
        <AppTabs
          value={modalTab}
          onChange={(_, v) => {
            if (!isSubmitting) {
              setModalTab(v);
            }
          }}
          sx={sx.modalTabs}
        >
          <AppTab
            icon={<PersonRounded sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Personal Details"
          />
          <AppTab
            icon={<KeyRounded sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="Change Password"
          />
        </AppTabs>
      </Box>

      {modalTab === 0 ? (
        <Stack spacing={2.5} sx={{ mt: 2 }}>
          <Box>
            <AppText variant="caption" sx={sx.modalLabel}>
              Full Name
            </AppText>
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
            <AppText variant="caption" sx={sx.modalLabel}>
              Phone Number
            </AppText>
            <AppInput
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              fullWidth
              size="small"
              disabled={updatingProfile}
              placeholder="e.g. +91 98260 11223"
            />
          </Box>

          <Box>
            <AppText variant="caption" sx={sx.modalLabel}>
              Aadhar Card No
            </AppText>
            <AppInput
              value={editAadhar}
              onChange={(e) => setEditAadhar(e.target.value)}
              fullWidth
              size="small"
              disabled={updatingProfile}
              placeholder="e.g. 1234 5678 9012"
            />
          </Box>

          <Box>
            <AppText variant="caption" sx={sx.modalLabel}>
              Registration No
            </AppText>
            <AppInput
              value={editRegistrationNo}
              onChange={(e) => setEditRegistrationNo(e.target.value)}
              fullWidth
              size="small"
              disabled={updatingProfile}
              placeholder="e.g. MCI-12345"
            />
          </Box>

          <Box>
            <AppText variant="caption" sx={sx.modalLabel}>
              Address
            </AppText>
            <AppInput
              value={editAddress}
              onChange={(e) => setEditAddress(e.target.value)}
              fullWidth
              size="small"
              multiline
              minRows={2}
              disabled={updatingProfile}
              placeholder="Enter full residential address"
            />
          </Box>
        </Stack>
      ) : (
        <Stack spacing={2.5} sx={{ mt: 2 }}>
          <Box>
            <AppText variant="caption" sx={sx.modalLabel}>
              Current Password
            </AppText>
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
            <AppText variant="caption" sx={sx.modalLabel}>
              New Password
            </AppText>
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
            <AppText variant="caption" sx={sx.modalLabel}>
              Confirm New Password
            </AppText>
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
