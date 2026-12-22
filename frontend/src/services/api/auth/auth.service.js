import { API_ENDPOINTS, apiClient, normalizeApiError } from '../provider';

const ME_CACHE_TTL_MS = 10000;
let inFlightMePromise = null;
let inFlightMeToken = null;
let cachedMeResponse = null;
let cachedMeTimestamp = 0;

export function clearAuthMeCache() {
  inFlightMePromise = null;
  inFlightMeToken = null;
  cachedMeResponse = null;
  cachedMeTimestamp = 0;
}

export async function login(payload) {
  try {
    clearAuthMeCache();
    const response = await apiClient.post(API_ENDPOINTS.auth.login, payload);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function register(payload) {
  try {
    clearAuthMeCache();
    const response = await apiClient.post(
      API_ENDPOINTS.auth.register,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function logout() {
  try {
    clearAuthMeCache();
    const response = await apiClient.post(API_ENDPOINTS.auth.logout);
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function getCurrentUser(options = {}) {
  const { useCache = true, force = false } = options;
  const now = Date.now();
  if (
    !force &&
    useCache &&
    cachedMeResponse &&
    now - cachedMeTimestamp < ME_CACHE_TTL_MS
  ) {
    return cachedMeResponse;
  }
  if (!force && inFlightMePromise) {
    return inFlightMePromise;
  }

  const requestToken = Symbol('auth-me');
  inFlightMeToken = requestToken;
  inFlightMePromise = (async () => {
    try {
      const response = await apiClient.get(API_ENDPOINTS.auth.me);
      if (inFlightMeToken === requestToken) {
        cachedMeResponse = response.data;
        cachedMeTimestamp = Date.now();
      }
      return response.data;
    } catch (error) {
      throw normalizeApiError(error);
    } finally {
      if (inFlightMeToken === requestToken) {
        inFlightMePromise = null;
        inFlightMeToken = null;
      }
    }
  })();

  return inFlightMePromise;
}

export async function forgotPassword(payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.auth.forgotPassword,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function resetPassword(payload) {
  try {
    clearAuthMeCache();
    const response = await apiClient.post(
      API_ENDPOINTS.auth.resetPassword,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function updateProfile(payload) {
  try {
    clearAuthMeCache();
    const response = await apiClient.patch(
      API_ENDPOINTS.auth.profile,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function changePassword(payload) {
  try {
    clearAuthMeCache();
    const response = await apiClient.post(
      API_ENDPOINTS.auth.changePassword,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function requestAccountDeletion(payload) {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.auth.deleteAccountRequest,
      payload,
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const authService = {
  login,
  register,
  signup: register,
  logout,
  getCurrentUser,
  me: getCurrentUser,
  forgotPassword,
  resetPassword,
  updateProfile,
  changePassword,
  requestAccountDeletion,
  clearAuthMeCache,
};
