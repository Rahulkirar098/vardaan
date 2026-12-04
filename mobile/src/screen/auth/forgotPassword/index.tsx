import React from 'react';
import { Pressable, View } from 'react-native';
import { Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import { AppButton, AppInput, AppText } from '../../../components/common';
import { AuthLayout } from '../../../layout';
import { navigate } from '../../../navigation/navigationRef';
import { routes } from '../../../navigation/routes';
import styles from './styles';

export interface ForgotPasswordFormValues {
  email: string;
}

export interface ForgotPasswordScreenProps {
  onSubmitForgotPassword?: (
    values: ForgotPasswordFormValues,
  ) => Promise<void> | void;
  onBackToLoginPress?: () => void;
}

const BACK_TO_LOGIN_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

const INITIAL_VALUES: ForgotPasswordFormValues = {
  email: '',
};

const forgotPasswordValidationSchema: Yup.ObjectSchema<ForgotPasswordFormValues> =
  Yup.object({
    email: Yup.string()
      .trim()
      .required('Email address is required')
      .email('Please enter a valid email address'),
  });

function ForgotPasswordScreen({
  onSubmitForgotPassword,
  onBackToLoginPress,
}: ForgotPasswordScreenProps) {
  const handleFormSubmit = async (
    values: ForgotPasswordFormValues,
    helpers: FormikHelpers<ForgotPasswordFormValues>,
  ) => {
    const normalizedValues: ForgotPasswordFormValues = {
      email: values.email.trim(),
    };

    try {
      await onSubmitForgotPassword?.(normalizedValues);
    } finally {
      helpers.setSubmitting(false);
    }
  };

  const handleBackToLogin = () => {
    if (onBackToLoginPress) {
      onBackToLoginPress();
      return;
    }
    navigate(routes.authentication.login);
  };

  return (
    <AuthLayout
      subtitle="Enter your registered email address to reset your password."
      testID="forgot-password-screen"
      title="Forgot Password?"
    >
      <Formik<ForgotPasswordFormValues>
        initialValues={INITIAL_VALUES}
        onSubmit={handleFormSubmit}
        validationSchema={forgotPasswordValidationSchema}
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
          const emailError =
            touched.email || submitCount > 0 ? errors.email : undefined;

          return (
            <View style={styles.form}>
              <AppInput
                accessibilityLabel="Email Address"
                disabled={isSubmitting}
                error={emailError}
                label="Email Address"
                onBlur={handleBlur('email')}
                onChangeText={handleChange('email')}
                onSubmitEditing={() => {
                  if (!isSubmitting) {
                    handleSubmit();
                  }
                }}
                placeholder="Enter your email address"
                returnKeyType="done"
                testID="forgot-password-email-input"
                type="email"
                value={values.email}
              />

              <AppButton
                disabled={isSubmitting}
                fullWidth
                loading={isSubmitting}
                onPress={() => {
                  if (!isSubmitting) {
                    handleSubmit();
                  }
                }}
                style={styles.submitButton}
                testID="forgot-password-submit-button"
                title="Send Reset Link"
                variant="primary"
              />

              <View style={styles.backLinkContainer}>
                <Pressable
                  accessibilityLabel="Back to Login"
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isSubmitting }}
                  disabled={isSubmitting}
                  hitSlop={BACK_TO_LOGIN_HIT_SLOP}
                  onPress={isSubmitting ? undefined : handleBackToLogin}
                  style={({ pressed }) => [
                    styles.backLinkButton,
                    pressed && !isSubmitting
                      ? styles.backLinkPressed
                      : undefined,
                  ]}
                  testID="forgot-password-back-link"
                >
                  <AppText
                    align="center"
                    color={isSubmitting ? 'textDisabled' : 'primary'}
                    variant="bodySmall"
                    weight="semibold"
                  >
                    Back to Login
                  </AppText>
                </Pressable>
              </View>
            </View>
          );
        }}
      </Formik>
    </AuthLayout>
  );
}

export default ForgotPasswordScreen;
