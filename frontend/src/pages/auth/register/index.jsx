import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Stack,
} from '@mui/material';
import { normalizeApiError, register } from '../../../services/api';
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

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { showSnackbar } = useSnackbar();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.name || !form.email || !form.password) {
      setError('Full name, email, and password are required.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password,
      });

      showSnackbar('Account created successfully. Redirecting to login...', 'success');
      setTimeout(() => {
        navigate('/login');
      }, 1000);
    } catch (err) {
      setError(
        normalizeApiError(err).message ||
          'Unable to create account. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create Your Account"
      subtitle="Start managing your hospital workforce from one place."
    >
      <Stack spacing={2.5}>
        {error && (
          <AppAlert severity="error" variant="outlined">
            {error}
          </AppAlert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2.5}>
            <AppInput label="Full Name" name="name" value={form.name} onChange={handleChange} required />
            <AppInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" required />
            <AppInput label="Phone" name="phone" value={form.phone} onChange={handleChange} autoComplete="tel" />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5}>
              <AppInput
                label="Password"
                name="password"
                type="password"
                placeholder="Create password"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
              <AppInput
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                placeholder="Confirm password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </Stack>

            <AppButton type="submit" variant="primary" size="large" loading={loading} fullWidth>
              Create Account
            </AppButton>
          </Stack>
        </Box>

        <AppDivider />

        <AppText variant="body2" color="text.secondary" align="center">
          Already have an account?{' '}
          <Link to="/login" style={{ color: colors.primary, fontWeight: 700 }}>
            Login
          </Link>
        </AppText>
      </Stack>
    </AuthLayout>
  );
};

export default Register;