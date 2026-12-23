import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Stack,
} from '@mui/material';
import { normalizeApiError, resetPassword } from '../../../services/api';
import { AuthLayout } from '../../../layout';
import { useSnackbar } from '../../../theme/useSnackbar';
import { colors } from '../../../theme';
import {
  AppAlert,
  AppButton,
  AppDivider,
  AppInput,
  AppText,
} from '../../../components/common';

const ResetPassword = () => {
  const navigate = useNavigate();
  const { token } = useParams();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const { showSnackbar } = useSnackbar();

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);

    if (name === 'password' || name === 'confirmPassword') {
      if (nextForm.confirmPassword && nextForm.password !== nextForm.confirmPassword) {
        setConfirmPasswordError('Passwords do not match.');
      } else {
        setConfirmPasswordError('');
      }
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setConfirmPasswordError('');

    if (!form.password || !form.confirmPassword) {
      if (!form.confirmPassword && form.password) {
        setConfirmPasswordError('Passwords do not match.');
      }
      setError('Please enter and confirm your new password.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setConfirmPasswordError('Passwords do not match.');
      setError('Passwords do not match.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    try {
      setLoading(true);
      await resetPassword({ token, password: form.password });
      showSnackbar('Password reset successfully. Redirecting to login.', 'success');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(
        normalizeApiError(err).message ||
          'Unable to reset password. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create New Password"
      subtitle="Enter your new password below."
    >
      <Stack spacing={2.5}>
        {error && (
          <AppAlert severity="error" variant="outlined">
            {error}
          </AppAlert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2.5}>
            <AppInput
              label="New Password"
              name="password"
              type="password"
              placeholder="Enter new password (min. 6 characters)"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />

            <AppInput
              label="Confirm New Password"
              name="confirmPassword"
              type="password"
              placeholder="Re-enter new password"
              value={form.confirmPassword}
              onChange={handleChange}
              error={Boolean(confirmPasswordError)}
              helperText={confirmPasswordError}
              autoComplete="new-password"
              required
            />

            <AppButton type="submit" variant="primary" size="large" loading={loading} fullWidth>
              Reset Password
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

export default ResetPassword;