import client from './api/client';

const auth = {
  login: (body) => client.post('/v1/auth/login', body),
  signup: (body) => client.post('/v1/auth/register', body),
  logout: () => client.post('/v1/auth/logout'),
  me: () => client.get('/v1/auth/me'),
  forgotPassword: (body) => client.post('/v1/auth/forgot-password', body),
  resetPassword: (body) => client.post('/v1/auth/reset-password', body),
  changePassword: (body) => client.post('/v1/auth/change-password', body),
  updateProfile: (body) => client.patch('/v1/auth/profile', body),
  requestAccountDeletion: (body) =>
    client.post('/v1/auth/delete-account-request', body),
};

export default auth;
