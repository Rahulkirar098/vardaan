import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Stack,
} from '@mui/material';
import { useAppDispatch } from '../../../redux';
import { setAuthenticated } from '../../../redux/reducer/auth';
import { login, normalizeApiError } from '../../../services/api';
import { decodeTokenPayload, saveAuthSession } from '../../../services/storage';
import { AuthLayout } from '../../../layout';

import { colors } from '../../../theme';
import {
  AppAlert,
  AppButton,
  AppDivider,
  AppInput,
  AppText,
} from '../../../components/common';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form, setForm] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.email || !form.password) {
      setError('Email and password are required.');
      return;
    }

    try {
      setLoading(true);
      const response = await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      const token = response?.data?.token;
      const userPayload = response?.data?.user;

      if (token) {
        const decoded = decodeTokenPayload(token);
        const normalizedUser = {
          ...(userPayload || {}),
          id: userPayload?._id || userPayload?.id || decoded?.id || '',
          role: userPayload?.role || decoded?.role || 'admin',
          name: userPayload?.name || 'User',
          email: userPayload?.email || form.email.trim().toLowerCase(),
          permissions: Array.isArray(userPayload?.permissions)
            ? userPayload.permissions
            : [],
          modules: Array.isArray(userPayload?.modules)
            ? userPayload.modules
            : ['core'],
        };

        saveAuthSession({ token, user: normalizedUser });
        dispatch(setAuthenticated({ user: normalizedUser, accessToken: token }));
        navigate('/dashboard');
        return;
      }

      navigate('/dashboard');
    } catch (err) {
      setError(normalizeApiError(err).message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to manage your hospital workforce."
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
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />

            <Box>
              <AppInput
                label="Password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />
              <Box sx={{ textAlign: 'right', mt: 1.25 }}>
                <Link
                  to="/forgot-password"
                  style={{ fontSize: '0.875rem', color: colors.textSecondary, fontWeight: 600 }}
                >
                  Forgot password?
                </Link>
              </Box>
            </Box>

            <AppButton type="submit" variant="primary" size="large" loading={loading} fullWidth>
              Sign In
            </AppButton>
          </Stack>
        </Box>

        <AppDivider />

        <AppText variant="body2" color="text.secondary" align="center">
          <Link
            to="/about"
            style={{ color: colors.primary, fontWeight: 700 }}
          >
            About Us
          </Link>
          {' • '}
          <Link
            to="/privacy"
            style={{ color: colors.primary, fontWeight: 700 }}
          >
            Privacy Policy
          </Link>
          {' • '}
          <Link
            to="/terms"
            style={{ color: colors.primary, fontWeight: 700 }}
          >
            Terms & Policies
          </Link>
          {' • '}
          <Link
            to="/delete-account"
            style={{ color: colors.primary, fontWeight: 700 }}
          >
            Account Deletion
          </Link>
        </AppText>

        {/* <AppText variant="body2" color="text.secondary" align="center">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            style={{ color: colors.primary, fontWeight: 700 }}
          >
            Register
          </Link>
        </AppText> */}
      </Stack>
    </AuthLayout>
  );
};

export default Login;