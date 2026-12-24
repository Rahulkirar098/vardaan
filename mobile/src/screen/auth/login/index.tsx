import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import {
  AppAlert,
  AppButton,
  AppInput,
  AppText,
} from '../../../components/common';
import { AuthLayout } from '../../../layout';
import { navigate } from '../../../navigation/navigationRef';
import { routes } from '../../../navigation/routes';
import { useAppDispatch } from '../../../redux';
import { setAuthenticated } from '../../../redux/reducer/auth';
import {
  login,
  normalizeApiError,
  PUBLIC_WEB_URLS,
} from '../../../services/api';
import { saveAuthToken } from '../../../services/storage';
import styles from './styles';

export interface LoginFormValues {
  email: string;
  password: string;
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

function LoginScreen() {
  const dispatch = useAppDispatch();
  const [apiError, setApiError] = React.useState<string | null>(null);
  const passwordInputRef = React.useRef<
    React.ComponentRef<typeof AppInput> | null
  >(null);

  const handleFormSubmit = async (
    values: LoginFormValues,
    helpers: FormikHelpers<LoginFormValues>,
  ) => {
    setApiError(null);

    const normalizedValues: LoginFormValues = {
      email: values.email.trim(),
      password: values.password,
    };

    try {
      const response = await login(normalizedValues);
      const token = response.data?.token;
      const user = response.data?.user;

      if (!token || !user) {
        throw new Error('Invalid login response received from server.');
      }

      await saveAuthToken(token);
      dispatch(
        setAuthenticated({
          user,
          accessToken: token,
        }),
      );
    } catch (error) {
      const normalizedError = normalizeApiError(error);
      setApiError(normalizedError.message);
    } finally {
      helpers.setSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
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

          const handleEmailChange = (text: string) => {
            if (apiError) {
              setApiError(null);
            }
            handleChange('email')(text);
          };

          const handlePasswordChange = (text: string) => {
            if (apiError) {
              setApiError(null);
            }
            handleChange('password')(text);
          };

          return (
            <View style={styles.form}>
              {apiError ? (
                <AppAlert
                  message={apiError}
                  testID="login-error-banner"
                  variant="error"
                />
              ) : null}

              <AppInput
                accessibilityLabel="Email Address"
                disabled={isSubmitting}
                error={emailError}
                label="Email Address"
                onBlur={handleBlur('email')}
                onChangeText={handleEmailChange}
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
                onChangeText={handlePasswordChange}
                onSubmitEditing={() => {
                  if (!isSubmitting) {
                    handleSubmit();
                  }
                }}
                placeholder="Enter your password"
                returnKeyType="done"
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

              <View style={styles.legalRow}>
                <Pressable
                  accessibilityLabel="About Us"
                  accessibilityRole="link"
                  onPress={() => {
                    navigate(routes.public.aboutUs);
                  }}
                  style={styles.legalLinkButton}
                  testID="login-about-us-link"
                >
                  <AppText color="primary" variant="caption" weight="semibold">
                    About Us
                  </AppText>
                </Pressable>
                <AppText color="textSecondary" variant="caption">
                  •
                </AppText>
                <Pressable
                  accessibilityLabel="Privacy Policy"
                  accessibilityRole="link"
                  onPress={() => {
                    navigate(routes.public.privacyPolicy);
                  }}
                  style={styles.legalLinkButton}
                  testID="login-privacy-policy-link"
                >
                  <AppText color="primary" variant="caption" weight="semibold">
                    Privacy Policy
                  </AppText>
                </Pressable>
                <AppText color="textSecondary" variant="caption">
                  •
                </AppText>
                <Pressable
                  accessibilityLabel="Terms & Policies"
                  accessibilityRole="link"
                  onPress={() => {
                    navigate(routes.public.termsPolicy);
                  }}
                  style={styles.legalLinkButton}
                  testID="login-terms-policy-link"
                >
                  <AppText color="primary" variant="caption" weight="semibold">
                    Terms & Policies
                  </AppText>
                </Pressable>
                <AppText color="textSecondary" variant="caption">
                  •
                </AppText>
                <Pressable
                  accessibilityLabel="Account Deletion"
                  accessibilityRole="link"
                  onPress={() => {
                    Linking.openURL(PUBLIC_WEB_URLS.deleteAccount).catch(
                      () => {},
                    );
                  }}
                  style={styles.legalLinkButton}
                  testID="login-delete-account-link"
                >
                  <AppText color="primary" variant="caption" weight="semibold">
                    Account Deletion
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

export default LoginScreen;
