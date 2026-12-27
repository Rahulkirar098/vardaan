import {
  Box,
  Drawer,
  List,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { LogoutRounded } from '@mui/icons-material';
import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../redux';
import { setUnauthenticated } from '../../redux/reducer/auth';
import { logout } from '../../services/api';
import { clearAuthSession, getAuthToken } from '../../services/storage';
import {
  getRoleDisplayName,
  getSidebarSectionsForRole,
} from '../../navigation/menuConfig';
import { colors, radius, shadows, sizing } from '../../theme';
import {
  AppIconButton,
  AppText,
  InitialsAvatar,
  Loading,
} from '../../components/common';

export const SIDEBAR_WIDTH = 250;

const getCurrentRole = () => {
  const token = localStorage.getItem('token');

  if (!token) return null;

  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    return payload.role || null;
  } catch {
    return null;
  }
};

const getCurrentUser = () => {
  const name = localStorage.getItem('userName') || 'User';
  const email = localStorage.getItem('userEmail') || '';
  const positionName = localStorage.getItem('positionName') || null;
  const hospitalName = localStorage.getItem('hospitalName') || '';

  return { name, email, positionName, hospitalName };
};

const isActivePath = (currentPath, targetPath) => {
  if (!targetPath) return false;

  if (currentPath === targetPath) return true;

  if (targetPath === '/structure') {
    return currentPath.startsWith('/structure');
  }

  if (targetPath === '/super-admin/hospitals') {
    return currentPath.startsWith('/super-admin/hospitals');
  }

  if (targetPath === '/employees') {
    return currentPath.startsWith('/employees');
  }

  if (targetPath === '/leaves') {
    return currentPath.startsWith('/leaves');
  }

  if (targetPath === '/attendance') {
    return currentPath.startsWith('/attendance');
  }

  if (targetPath === '/access-management') {
    return currentPath.startsWith('/access-management');
  }

  if (targetPath === '/profile') {
    return currentPath.startsWith('/profile');
  }

  return false;
};

const Section = ({ title, isFirst, children }) => {
  if (!title && !children) return null;

  return (
    <Box sx={{ mb: 1.5 }}>
      {title && (
        <AppText
          variant="caption"
          sx={{
            display: 'block',
            px: 1.5,
            pt: isFirst ? 0.5 : 2,
            pb: 0.75,
            color: colors.textDisabled,
            letterSpacing: '0.08em',
            fontWeight: 700,
            fontSize: '0.7rem',
            textTransform: 'uppercase',
          }}
        >
          {title}
        </AppText>
      )}
      {children}
    </Box>
  );
};

const NavItem = ({ item, currentPath, onClick }) => {
  const Icon = item.icon;
  const active = isActivePath(currentPath, item.path);

  return (
    <ListItemButton
      onClick={onClick}
      sx={{
        minHeight: sizing.buttonMd,
        px: 1.5,
        py: 0.85,
        mb: 0.4,
        borderRadius: `${radius.md}px`,
        background: active ? colors.glass.pillGradient : 'transparent',
        border: `1px solid ${active ? colors.glass.border : 'transparent'}`,
        boxShadow: active ? shadows.glassSubtle : 'none',
        color: active ? colors.textPrimary : colors.textSecondary,
        transition: 'all 160ms ease',
        '&:hover': {
          backgroundColor: active ? colors.glass.surfaceHover : colors.glass.surfaceSubtle,
          borderColor: active ? colors.glass.borderOuter : 'rgba(255, 255, 255, 0.65)',
          color: colors.textPrimary,
          '& .MuiListItemIcon-root': {
            color: active ? colors.primary : colors.textPrimary,
          },
        },
      }}
    >
      <ListItemIcon
        sx={{
          minWidth: 32,
          color: active ? colors.primary : colors.textSecondary,
          transition: 'color 150ms ease',
          '& .MuiSvgIcon-root': {
            fontSize: 20,
          },
        }}
      >
        <Icon />
      </ListItemIcon>
      <ListItemText
        primary={item.label}
        slotProps={{
          primary: {
            fontSize: '0.875rem',
            fontWeight: active ? 700 : 500,
            color: active ? colors.textPrimary : 'inherit',
            noWrap: true,
          },
        }}
      />
    </ListItemButton>
  );
};

const UserCard = ({ user, role, onLogout }) => (
  <Box
    sx={{
      border: `1px solid ${colors.glass.borderOuter}`,
      borderRadius: `${radius.md}px`,
      backgroundColor: colors.glass.surfaceSubtle,
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      boxShadow: shadows.glassSubtle,
      p: 1.25,
      transition: 'all 160ms ease',
      '&:hover': {
        backgroundColor: colors.glass.surfaceHover,
        borderColor: colors.primary,
      },
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <InitialsAvatar
        name={user?.name}
        size={36}
        sx={{
          backgroundColor: colors.primary,
          color: colors.white,
          fontWeight: 700,
        }}
      />
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <AppText
          variant="body2"
          sx={{
            fontWeight: 700,
            fontSize: '0.875rem',
            color: colors.primary,
            lineHeight: 1.25,
          }}
          noWrap
        >
          {user?.name || 'User'}
        </AppText>
        <AppText
          variant="caption"
          sx={{
            color: colors.textSecondary,
            fontSize: '0.75rem',
            fontWeight: 500,
            lineHeight: 1.25,
            display: 'block',
          }}
          noWrap
        >
          {user?.positionName || getRoleDisplayName(role)}
        </AppText>
      </Box>
      <Tooltip title="Logout">
        <AppIconButton
          size="small"
          onClick={onLogout}
          aria-label="Logout"
          sx={{
            color: colors.textSecondary,
            borderRadius: `${radius.sm}px`,
            p: 0.75,
            '&:hover': {
              color: colors.primary,
              backgroundColor: colors.primaryLight,
            },
          }}
        >
          <LogoutRounded fontSize="small" />
        </AppIconButton>
      </Tooltip>
    </Box>
  </Box>
);

const Brand = ({ hospitalName, role }) => {
  const isSuperAdmin = role === 'super_admin';
  const displayName = hospitalName || (isSuperAdmin ? 'Super Admin' : 'Hospital Workspace');

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 0.5 }}>
      <InitialsAvatar
        name={displayName}
        size={36}
        sx={{
          borderRadius: `${radius.sm}px`,
          backgroundColor: colors.primary,
          color: colors.white,
          fontWeight: 700,
          fontSize: '0.875rem',
          letterSpacing: '-0.02em',
          flexShrink: 0,
          boxShadow: shadows.sm,
        }}
      />
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <AppText
          sx={{
            fontWeight: 700,
            fontSize: '1rem',
            lineHeight: 1.25,
            letterSpacing: '-0.01em',
            color: colors.primary,
          }}
          noWrap
          title={displayName}
        >
          {displayName}
        </AppText>
      </Box>
    </Box>
  );
};

const Sidebar = ({ role: forcedRole, user: userProp, onLogout, mobileOpen = false, onMobileClose = () => {} }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const reduxUser = useAppSelector((state) => state.auth.user);
  const loading = !getAuthToken();
  const effectiveUser = userProp || reduxUser || getCurrentUser();
  const resolvedRole = forcedRole || effectiveUser?.role || getCurrentRole();
  const currentUser = effectiveUser;
  const sections = useMemo(
    () =>
      getSidebarSectionsForRole(
        resolvedRole,
        effectiveUser?.permissions,
        effectiveUser?.modules,
      ),
    [resolvedRole, effectiveUser?.permissions, effectiveUser?.modules]
  );

  const handleLogout = async () => {
    if (onLogout) {
      await onLogout();
    } else {
      try {
        const token = getAuthToken();
        if (token) {
          await logout();
        }
      } catch {
        // ignore network errors on logout
      } finally {
        clearAuthSession();
        dispatch(setUnauthenticated());
        navigate('/login');
      }
    }

    onMobileClose();
  };

  const content = loading || !resolvedRole || !sections ? (
    <Box
      sx={{
        width: SIDEBAR_WIDTH,
        height: '100%',
        backgroundColor: colors.glass.surface,
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderRight: `1px solid ${colors.glass.borderOuter}`,
      }}
    >
      <Loading label="Loading…" height="100%" />
    </Box>
  ) : (
    <Box
      sx={{
        width: SIDEBAR_WIDTH,
        height: '100%',
        backgroundColor: colors.glass.surface,
        backgroundImage: colors.glass.surfaceGradient,
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderRight: `1px solid ${colors.glass.borderOuter}`,
        boxShadow: 'inset -1px 0 0 rgba(255, 255, 255, 0.7)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Top Brand Header */}
      <Box sx={{ px: 2.5, pt: 2.75, pb: 2.25, flexShrink: 0 }}>
        <Brand hospitalName={currentUser?.hospitalName} role={resolvedRole} />
      </Box>

      {/* Navigation Groups */}
      <Box sx={{ flexGrow: 1, minHeight: 0, overflowY: 'auto', px: 1.75, py: 0.5 }}>
        <List disablePadding>
          {sections.map((section, idx) => (
            <Section key={section.title || `section-${idx}`} title={section.title} isFirst={idx === 0}>
              {section.items.map((item) => (
                <NavItem
                  key={`${section.title}-${item.label}`}
                  item={item}
                  currentPath={location.pathname}
                  onClick={async () => {
                    navigate(item.path);
                    onMobileClose();
                  }}
                />
              ))}
            </Section>
          ))}
        </List>
      </Box>

      {/* Fixed Bottom User Card */}
      <Box sx={{ px: 2, py: 2, borderTop: `1px solid ${colors.primaryLight}`, flexShrink: 0 }}>
        <UserCard user={currentUser} role={resolvedRole} onLogout={handleLogout} />
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: SIDEBAR_WIDTH,
            height: '100%',
            border: 'none',
            background: 'transparent',
          },
        }}
      >
        {content}
      </Drawer>
    );
  }

  return (
    <Box
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        height: '100%',
        alignSelf: 'stretch',
      }}
    >
      {content}
    </Box>
  );
};

export default Sidebar;