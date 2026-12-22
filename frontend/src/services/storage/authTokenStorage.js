const AUTH_TOKEN_KEY = 'token';

const SESSION_KEYS = [
  'token',
  'userId',
  'role',
  'userName',
  'userEmail',
  'positionName',
  'permissions',
  'modules',
  'hospitalId',
  'hospitalName',
  'hospitalLocation',
  'employeeId',
];

const parseJsonArray = (raw, fallback = []) => {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export function saveAuthToken(token) {
  if (!token || typeof token !== 'string') {
    throw new Error('Cannot persist an empty authentication token');
  }
  localStorage.setItem(AUTH_TOKEN_KEY, token);
}

export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || null;
  } catch {
    return null;
  }
}

export function clearAuthToken() {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    return true;
  } catch {
    return false;
  }
}

export function decodeTokenPayload(token) {
  if (!token) return null;
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function getAuthSessionUser() {
  try {
    const token = getAuthToken();
    if (!token) return null;
    const payload = decodeTokenPayload(token);
    const id = localStorage.getItem('userId') || payload?.id || '';
    const role = localStorage.getItem('role') || payload?.role || 'employee';

    return {
      id,
      _id: id,
      name: localStorage.getItem('userName') || 'User',
      email: localStorage.getItem('userEmail') || '',
      role,
      positionName: localStorage.getItem('positionName') || '',
      permissions: parseJsonArray(localStorage.getItem('permissions'), []),
      modules: parseJsonArray(localStorage.getItem('modules'), ['core']),
      hospitalId: localStorage.getItem('hospitalId') || '',
      hospitalName: localStorage.getItem('hospitalName') || '',
      hospitalLocation: localStorage.getItem('hospitalLocation') || '',
      employeeId: localStorage.getItem('employeeId') || '',
    };
  } catch {
    return null;
  }
}

export function saveAuthSession({ token, user }) {
  if (token) {
    saveAuthToken(token);
  }
  if (!user || typeof user !== 'object') return;

  const tokenPayload = decodeTokenPayload(token || getAuthToken());
  const uid = user.id || user._id || tokenPayload?.id || '';
  const name = user.name || 'User';
  const email = user.email || '';
  const role = user.role || tokenPayload?.role || 'employee';
  const positionName = user.positionName || '';
  const permissions = Array.isArray(user.permissions) ? user.permissions : [];
  const modules = Array.isArray(user.modules) ? user.modules : ['core'];
  const hospitalId = user.hospitalId || '';
  const hospitalName = user.hospitalName || '';
  const hospitalLocation = user.hospitalLocation || '';
  const employeeId = user.employeeId || '';

  if (uid) {
    localStorage.setItem('userId', uid);
  } else {
    localStorage.removeItem('userId');
  }
  localStorage.setItem('userName', name);
  if (email) {
    localStorage.setItem('userEmail', email);
  } else {
    localStorage.removeItem('userEmail');
  }
  localStorage.setItem('role', role);
  localStorage.setItem('permissions', JSON.stringify(permissions));
  localStorage.setItem('modules', JSON.stringify(modules));

  const optionalPairs = [
    ['positionName', positionName],
    ['hospitalId', hospitalId],
    ['hospitalName', hospitalName],
    ['hospitalLocation', hospitalLocation],
    ['employeeId', employeeId],
  ];
  optionalPairs.forEach(([key, value]) => {
    if (value) {
      localStorage.setItem(key, value);
    } else {
      localStorage.removeItem(key);
    }
  });
}

export function clearAuthSession() {
  try {
    SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
    return true;
  } catch {
    return false;
  }
}
