import client from './api/client';

const ME_CACHE_TTL_MS = 10000;
let inFlightMePromise = null;
let cachedMeResponse = null;
let cachedMeTimestamp = 0;

export const clearAuthMeCache = () => {
  inFlightMePromise = null;
  cachedMeResponse = null;
  cachedMeTimestamp = 0;
};

const invalidateOnResolve = (promise) =>
  promise.then((res) => {
    clearAuthMeCache();
    return res;
  });

const auth = {
  login: (body) => invalidateOnResolve(client.post('/v1/auth/login', body)),
  signup: (body) => invalidateOnResolve(client.post('/v1/auth/register', body)),
  logout: () => {
    clearAuthMeCache();
    return client.post('/v1/auth/logout');
  },
  me: ({ force = false } = {}) => {
    const now = Date.now();
    if (!force && cachedMeResponse && now - cachedMeTimestamp < ME_CACHE_TTL_MS) {
      return Promise.resolve(cachedMeResponse);
    }
    if (!force && inFlightMePromise) {
      return inFlightMePromise;
    }
    const request = client
      .get('/v1/auth/me')
      .then((res) => {
        cachedMeResponse = res;
        cachedMeTimestamp = Date.now();
        return res;
      })
      .finally(() => {
        if (inFlightMePromise === request) {
          inFlightMePromise = null;
        }
      });
    inFlightMePromise = request;
    return request;
  },
  forgotPassword: (body) => client.post('/v1/auth/forgot-password', body),
  resetPassword: (body) =>
    invalidateOnResolve(client.post('/v1/auth/reset-password', body)),
  changePassword: (body) =>
    invalidateOnResolve(client.post('/v1/auth/change-password', body)),
  updateProfile: (body) =>
    invalidateOnResolve(client.patch('/v1/auth/profile', body)),
  requestAccountDeletion: (body) =>
    client.post('/v1/auth/delete-account-request', body),
};

export default auth;
