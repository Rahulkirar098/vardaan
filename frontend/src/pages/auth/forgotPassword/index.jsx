import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Stack,
} from '@mui/material';
import { forgotPassword, normalizeApiError } from '../../../services/api';
import { AuthLayout } from '../../../layout';
import { colors } from '../../../theme';
import {
  AppAlert,
  AppButton,
  AppDivider,
  AppInput,
  AppText,
} from '../../../components/common';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!email) {
      setError('Email is required.');
      return;
    }

    try {
      setLoading(true);
      const response = await forgotPassword({ email: email.trim().toLowerCase() });
      setSuccess(
        response?.message ||
          'If an account exists for this email, a password reset link has been sent.',
      );
    } catch (err) {
      setError(
        normalizeApiError(err).message ||
          'Unable to send the reset link. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your email and we will send you a password reset link."
    >
      <Stack spacing={2.5}>
        {error && (
          <AppAlert severity="error" variant="outlined">
            {error}
          </AppAlert>
        )}

        {success && (
          <AppAlert severity="success" variant="outlined">
            {success}
          </AppAlert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2.5}>
            <AppInput
              label="Email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />

            <AppButton type="submit" variant="primary" size="large" loading={loading} fullWidth>
              Send Reset Link
            </AppButton>
          </Stack>
        </Box>

        <AppDivider />

        <AppText variant="body2" color="text.secondary" align="center">
          Remembered your password?{' '}
          <Link to="/login" style={{ color: colors.primary, fontWeight: 700 }}>
            Login
          </Link>
        </AppText>
      </Stack>
    </AuthLayout>
  );
};

export default ForgotPassword;