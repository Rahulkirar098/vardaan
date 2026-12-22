import { Navigate } from 'react-router-dom';
import AdminDashboard from '../pages/admin/AdminDashboard';
import { store } from '../redux';
import { setUnauthenticated } from '../redux/reducer/auth';
import {
  clearAuthSession,
  decodeTokenPayload,
  getAuthToken,
} from '../services/storage';
import { hasPermission } from '../utils/permissions';
import { getDefaultRedirectForRole, routes } from './routes';

export const selectCanAccessMainRoutes = (state) =>
  state.auth.status === 'authenticated';

const clearSession = () => {
  clearAuthSession();
  store.dispatch(setUnauthenticated());
};

const getValidatedRole = () => {
  const token = getAuthToken();
  if (!token) return null;

  const payload = decodeTokenPayload(token);
  if (!payload) {
    clearSession();
    return null;
  }

  if (payload.exp && Date.now() >= payload.exp * 1000) {
    clearSession();
    return null;
  }

  return payload.role || null;
};

const getStoredModules = () => {
  try {
    const raw = localStorage.getItem('modules');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export function DashboardRoute() {
  const role = getValidatedRole();

  if (role === 'super_admin') {
    return <Navigate to={routes.main.superAdminDashboard} replace />;
  }

  return <AdminDashboard />;
}

export function ProtectedRoute({
  children,
  allowedRoles,
  requiredModule,
  requiredPermission,
  requiredAnyPermission,
}) {
  const token = getAuthToken();
  if (!token) {
    return <Navigate to={routes.authentication.login} replace />;
  }

  const role = getValidatedRole();
  if (!role) {
    return <Navigate to={routes.authentication.login} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={getDefaultRedirectForRole(role)} replace />;
  }

  if (role === 'employee') {
    if (requiredModule) {
      const mods = getStoredModules();
      if (!mods || !mods.includes(requiredModule)) {
        return <Navigate to={getDefaultRedirectForRole(role)} replace />;
      }
    }

    if (requiredPermission && !hasPermission(requiredPermission)) {
      return <Navigate to={getDefaultRedirectForRole(role)} replace />;
    }

    if (requiredAnyPermission && Array.isArray(requiredAnyPermission)) {
      const hasAny = requiredAnyPermission.some((perm) => hasPermission(perm));
      if (!hasAny) {
        return <Navigate to={getDefaultRedirectForRole(role)} replace />;
      }
    }
  }

  return children;
}

export function PublicOnlyRoute({ children }) {
  const token = getAuthToken();
  const role = getValidatedRole();

  if (token && role) {
    return <Navigate to={getDefaultRedirectForRole(role)} replace />;
  }

  return children;
}
