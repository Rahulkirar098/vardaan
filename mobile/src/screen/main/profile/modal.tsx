import React from 'react';
import { View } from 'react-native';
import { Formik, type FormikHelpers } from 'formik';
import { KeyRound, UserRound } from 'lucide-react-native';
import * as Yup from 'yup';
import {
  AppAlert,
  AppButton,
  AppInput,
  AppModal,
  AppTabs,
  useToast,
  type AppInputRef,
  type AppTabItem,
} from '../../../components/common';
import type { User } from '../../../redux';
import {
  changePassword,
  normalizeApiError,
  updateProfile,
} from '../../../services/api';
import styles from './styles';

export type ProfileModalTab = 'details' | 'password';

interface UpdateProfileFormValues {
  name: string;
  phone: string;
}

interface ChangePasswordFormValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface EditProfileModalProps {
  visible: boolean;
  initialTab?: ProfileModalTab;
  profile: User | null;
  onClose: () => void;
  onProfileUpdated: (updatedFields: Partial<User>) => void;
}

const MODAL_TABS: AppTabItem[] = [
  { label: 'Personal Details', value: 'details', icon: UserRound },
  { label: 'Change Password', value: 'password', icon: KeyRound },
];

const profileValidationSchema = Yup.object({
  name: Yup.string().trim().required('Full name cannot be empty.'),
  phone: Yup.string().trim().max(25, 'Phone number is too long.'),
});

const passwordValidationSchema = Yup.object({
  currentPassword: Yup.string().required('Current password is required.'),
  newPassword: Yup.string()
    .min(6, 'New password must be at least 6 characters long.')
    .required('New password is required.'),
  confirmPassword: Yup.string()
    .oneOf(
      [Yup.ref('newPassword')],
      'New password and confirm password do not match.',
    )
    .required('Please confirm your new password.'),
});

export function EditProfileModal({
  visible,
  initialTab = 'details',
  profile,
  onClose,
  onProfileUpdated,
}: EditProfileModalProps) {
  const { showToast } = useToast();
  const [modalTab, setModalTab] = React.useState<ProfileModalTab>(initialTab);
  const [isModalSubmitting, setIsModalSubmitting] = React.useState(false);

  const [profileFeedback, setProfileFeedback] = React.useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [passwordFeedback, setPasswordFeedback] = React.useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const phoneInputRef = React.useRef<AppInputRef | null>(null);
  const newPasswordInputRef = React.useRef<AppInputRef | null>(null);
  const confirmPasswordInputRef = React.useRef<AppInputRef | null>(null);

  React.useEffect(() => {
    if (visible) {
      setModalTab(initialTab);
      setProfileFeedback(null);
      setPasswordFeedback(null);
    }
  }, [visible, initialTab]);

  const handleClose = () => {
    if (isModalSubmitting) {
      return;
    }
    onClose();
  };

  const handleUpdateProfileSubmit = async (
    values: UpdateProfileFormValues,
    helpers: FormikHelpers<UpdateProfileFormValues>,
  ) => {
    setProfileFeedback(null);
    setIsModalSubmitting(true);

    const normalizedName = values.name.trim();
    const normalizedPhone = values.phone.trim();

    try {
      const response = await updateProfile({
        name: normalizedName,
        phone: normalizedPhone,
      });

      const updatedFields: Partial<User> = {
        ...(response.data ?? {}),
        name: response.data?.name ?? normalizedName,
        phone:
          response.data?.phone !== undefined
            ? response.data.phone
            : normalizedPhone || null,
      };

      onProfileUpdated(updatedFields);

      const successMessage =
        response.message || 'Profile details updated successfully.';
      showToast({ type: 'success', message: successMessage });
      onClose();
    } catch (error) {
      const normalized = normalizeApiError(error);
      setProfileFeedback({ type: 'error', message: normalized.message });
    } finally {
      helpers.setSubmitting(false);
      setIsModalSubmitting(false);
    }
  };

  const handleChangePasswordSubmit = async (
    values: ChangePasswordFormValues,
    helpers: FormikHelpers<ChangePasswordFormValues>,
  ) => {
    setPasswordFeedback(null);
    setIsModalSubmitting(true);

    try {
      const response = await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      const successMessage =
        response.message || 'Password changed successfully.';
      helpers.resetForm();
      showToast({ type: 'success', message: successMessage });
      onClose();
    } catch (error) {
      const normalized = normalizeApiError(error);
      setPasswordFeedback({ type: 'error', message: normalized.message });
    } finally {
      helpers.setSubmitting(false);
      setIsModalSubmitting(false);
    }
  };

  return (
    <AppModal
      closeOnBackButton={!isModalSubmitting}
      closeOnBackdropPress={!isModalSubmitting}
      description="Update your account details or change your password."
      onClose={handleClose}
      scrollable
      showCloseButton={!isModalSubmitting}
      size="large"
      testID="profile-edit-modal"
      title="Edit Profile"
      visible={visible}
    >
      <AppTabs
        fullWidth
        onChange={value => {
          if (!isModalSubmitting) {
            setModalTab(value as ProfileModalTab);
          }
        }}
        style={styles.modalTabs}
        tabs={MODAL_TABS}
        testID="profile-modal-tabs"
        value={modalTab}
      />

      {modalTab === 'details' ? (
        <Formik<UpdateProfileFormValues>
          enableReinitialize
          initialValues={{
            name: profile?.name || '',
            phone: profile?.phone || '',
          }}
          onSubmit={handleUpdateProfileSubmit}
          validationSchema={profileValidationSchema}
        >
          {({
            values,
            errors,
            touched,
            submitCount,
            isSubmitting,
            handleChange,
            handleBlur,
            handleSubmit,
          }) => {
            const nameError =
              touched.name || submitCount > 0 ? errors.name : undefined;
            const phoneError =
              touched.phone || submitCount > 0 ? errors.phone : undefined;

            return (
              <View style={styles.modalForm}>
                {profileFeedback ? (
                  <AppAlert
                    message={profileFeedback.message}
                    testID={`profile-update-${profileFeedback.type}`}
                    variant={profileFeedback.type}
                  />
                ) : null}

                <AppInput
                  accessibilityLabel="Full Name"
                  disabled={isSubmitting}
                  error={nameError}
                  label="Full Name"
                  onBlur={handleBlur('name')}
                  onChangeText={handleChange('name')}
                  onSubmitEditing={() => phoneInputRef.current?.focus()}
                  placeholder="e.g. Dr. Asha Patel"
                  required
                  returnKeyType="next"
                  testID="edit-profile-name-input"
                  value={values.name}
                />

                <AppInput
                  ref={phoneInputRef}
                  accessibilityLabel="Phone Number"
                  disabled={isSubmitting}
                  error={phoneError}
                  label="Phone Number"
                  onBlur={handleBlur('phone')}
                  onChangeText={handleChange('phone')}
                  onSubmitEditing={() => {
                    if (!isSubmitting) {
                      handleSubmit();
                    }
                  }}
                  placeholder="e.g. +91 98260 11223"
                  returnKeyType="done"
                  testID="edit-profile-phone-input"
                  type="phone"
                  value={values.phone}
                />

                <View style={styles.modalActions}>
                  <AppButton
                    accessibilityLabel="Close"
                    disabled={isSubmitting}
                    onPress={handleClose}
                    size="medium"
                    testID="edit-profile-close-button"
                    title="Close"
                    variant="outline"
                  />
                  <AppButton
                    accessibilityLabel="Save Details"
                    disabled={isSubmitting}
                    loading={isSubmitting}
                    onPress={() => {
                      if (!isSubmitting) {
                        handleSubmit();
                      }
                    }}
                    size="medium"
                    testID="edit-profile-save-button"
                    title="Save Details"
                    variant="primary"
                  />
                </View>
              </View>
            );
          }}
        </Formik>
      ) : (
        <Formik<ChangePasswordFormValues>
          initialValues={{
            currentPassword: '',
            newPassword: '',
            confirmPassword: '',
          }}
          onSubmit={handleChangePasswordSubmit}
          validationSchema={passwordValidationSchema}
        >
          {({
            values,
            errors,
            touched,
            submitCount,
            isSubmitting,
            handleChange,
            handleBlur,
            handleSubmit,
          }) => {
            const currentPasswordError =
              touched.currentPassword || submitCount > 0
                ? errors.currentPassword
                : undefined;
            const newPasswordError =
              touched.newPassword || submitCount > 0
                ? errors.newPassword
                : undefined;
            const confirmPasswordError =
              touched.confirmPassword || submitCount > 0
                ? errors.confirmPassword
                : undefined;

            return (
              <View style={styles.modalForm}>
                {passwordFeedback ? (
                  <AppAlert
                    message={passwordFeedback.message}
                    testID={`change-password-${passwordFeedback.type}`}
                    variant={passwordFeedback.type}
                  />
                ) : null}

                <AppInput
                  accessibilityLabel="Current Password"
                  disabled={isSubmitting}
                  error={currentPasswordError}
                  label="Current Password"
                  onBlur={handleBlur('currentPassword')}
                  onChangeText={handleChange('currentPassword')}
                  onSubmitEditing={() =>
                    newPasswordInputRef.current?.focus()
                  }
                  placeholder="Enter current password"
                  required
                  returnKeyType="next"
                  showPasswordToggle
                  testID="change-password-current-input"
                  type="password"
                  value={values.currentPassword}
                />

                <AppInput
                  ref={newPasswordInputRef}
                  accessibilityLabel="New Password"
                  disabled={isSubmitting}
                  error={newPasswordError}
                  helperText="Minimum 6 characters"
                  label="New Password"
                  onBlur={handleBlur('newPassword')}
                  onChangeText={handleChange('newPassword')}
                  onSubmitEditing={() =>
                    confirmPasswordInputRef.current?.focus()
                  }
                  placeholder="Enter new password"
                  required
                  returnKeyType="next"
                  showPasswordToggle
                  testID="change-password-new-input"
                  type="password"
                  value={values.newPassword}
                />

                <AppInput
                  ref={confirmPasswordInputRef}
                  accessibilityLabel="Confirm New Password"
                  disabled={isSubmitting}
                  error={confirmPasswordError}
                  label="Confirm New Password"
                  onBlur={handleBlur('confirmPassword')}
                  onChangeText={handleChange('confirmPassword')}
                  onSubmitEditing={() => {
                    if (!isSubmitting) {
                      handleSubmit();
                    }
                  }}
                  placeholder="Re-enter new password"
                  required
                  returnKeyType="done"
                  showPasswordToggle
                  testID="change-password-confirm-input"
                  type="password"
                  value={values.confirmPassword}
                />

                <View style={styles.modalActions}>
                  <AppButton
                    accessibilityLabel="Close"
                    disabled={isSubmitting}
                    onPress={handleClose}
                    size="medium"
                    testID="change-password-close-button"
                    title="Close"
                    variant="outline"
                  />
                  <AppButton
                    accessibilityLabel="Update Password"
                    disabled={isSubmitting}
                    loading={isSubmitting}
                    onPress={() => {
                      if (!isSubmitting) {
                        handleSubmit();
                      }
                    }}
                    size="medium"
                    testID="change-password-submit-button"
                    title="Update Password"
                    variant="primary"
                  />
                </View>
              </View>
            );
          }}
        </Formik>
      )}
    </AppModal>
  );
}
