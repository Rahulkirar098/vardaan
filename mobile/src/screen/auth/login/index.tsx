import React from 'react';
import { Pressable, View } from 'react-native';
import { Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import {
  AppButton,
  AppInput,
  AppText,
} from '../../../components/common';
import { AuthLayout } from '../../../layout';
import { navigate } from '../../../navigation/navigationRef';
import { routes } from '../../../navigation/routes';
import styles from './styles';

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface LoginScreenProps {
  onSubmitLogin?: (values: LoginFormValues) => Promise<void> | void;
  onForgotPasswordPress?: () => void;
}

const FORGOT_PASSWORD_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

const INITIAL_VALUES: LoginFormValues = {
  email: '',
  password: '',
};

const loginValidationSchema: Yup.ObjectSchema<LoginFormValues> = Yup.object({
  email: Yup.string()
    .trim()
    .required('Email address is required')
    .email('Please enter a valid email address'),
  password: Yup.string().required('Password is required'),
});

function LoginScreen({
  onSubmitLogin,
  onForgotPasswordPress,
}: LoginScreenProps) {
  const passwordInputRef = React.useRef<
    React.ComponentRef<typeof AppInput> | null
  >(null);

  const handleFormSubmit = async (
    values: LoginFormValues,
    helpers: FormikHelpers<LoginFormValues>,
  ) => {
    const normalizedValues: LoginFormValues = {
      email: values.email.trim(),
      password: values.password,
    };

    try {
      await onSubmitLogin?.(normalizedValues);
    } finally {
      helpers.setSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    if (onForgotPasswordPress) {
      onForgotPasswordPress();
      return;
    }
    navigate(routes.authentication.forgotPassword);
  };

  return (
    <AuthLayout
      title="Welcome Back!"
      subtitle="Sign in to continue to your account."
      testID="login-screen"
    >
      <Formik<LoginFormValues>
        initialValues={INITIAL_VALUES}
        onSubmit={handleFormSubmit}
        validationSchema={loginValidationSchema}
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
          const passwordError =
            touched.password || submitCount > 0 ? errors.password : undefined;

          return (
            <View style={styles.form}>
              <AppInput
                accessibilityLabel="Email Address"
                disabled={isSubmitting}
                error={emailError}
                label="Email Address"
                onBlur={handleBlur('email')}
                onChangeText={handleChange('email')}
                onSubmitEditing={() => passwordInputRef.current?.focus()}
                placeholder="Enter your email address"
                returnKeyType="next"
                testID="login-email-input"
                type="email"
                value={values.email}
              />

              <AppInput
                ref={passwordInputRef}
                accessibilityLabel="Password"
                disabled={isSubmitting}
                error={passwordError}
                label="Password"
                onBlur={handleBlur('password')}
                onChangeText={handleChange('password')}
                onSubmitEditing={() => {
                  if (!isSubmitting) {
                    handleSubmit();
                  }
                }}
                placeholder="Enter your password"
                returnKeyType="done"
                showPasswordToggle={false}
                testID="login-password-input"
                type="password"
                value={values.password}
              />

              <View style={styles.optionsRow}>
                <Pressable
                  accessibilityLabel="Forgot Password?"
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isSubmitting }}
                  disabled={isSubmitting}
                  hitSlop={FORGOT_PASSWORD_HIT_SLOP}
                  onPress={isSubmitting ? undefined : handleForgotPassword}
                  style={({ pressed }) => [
                    styles.forgotPasswordButton,
                    pressed && !isSubmitting
                      ? styles.forgotPasswordPressed
                      : undefined,
                  ]}
                  testID="login-forgot-password-button"
                >
                  <AppText
                    color={isSubmitting ? 'textDisabled' : 'primary'}
                    variant="bodySmall"
                    weight="semibold"
                  >
                    Forgot Password?
                  </AppText>
                </Pressable>
              </View>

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
                testID="login-submit-button"
                title="Sign In"
                variant="primary"
              />
            </View>
          );
        }}
      </Formik>
    </AuthLayout>
  );
}

export default LoginScreen;
