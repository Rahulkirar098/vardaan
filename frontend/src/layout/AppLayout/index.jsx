import { useMediaQuery, useTheme } from '@mui/material';
import { useState, useEffect } from 'react';
import AppNavbar, { NAVBAR_HEIGHT } from '../../components/Navbar';
import AppSidebar, { SIDEBAR_WIDTH } from '../../components/Sidebar';
import { useAppDispatch, useAppSelector } from '../../redux';
import { setAuthenticated } from '../../redux/reducer/auth';
import { getCurrentUser } from '../../services/api';
import {
  getAuthSessionUser,
  getAuthToken,
  saveAuthSession,
} from '../../services/storage';
import {
  AppLayoutRoot,
  AppLayoutBody,
  AppLayoutMain,
  AppLayoutContentWrapper,
} from './styles';

const getInitialUser = () =>
  getAuthSessionUser() || {
    id: '',
    name: 'User',
    email: '',
    role: null,
    positionName: '',
    permissions: [],
    modules: ['core'],
    hospitalId: '',
    hospitalName: '',
    hospitalLocation: '',
    employeeId: '',
  };

const AppLayout = ({ children, onLogout, title, breadcrumb }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const dispatch = useAppDispatch();
  const reduxUser = useAppSelector((state) => state.auth.user);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userProfile, setUserProfile] = useState(
    () => reduxUser || getInitialUser(),
  );

  useEffect(() => {
    if (reduxUser) {
      setUserProfile(reduxUser);
    }
  }, [reduxUser]);

  useEffect(() => {
    let isMounted = true;

    const fetchUserProfile = async () => {
      try {
        const res = await getCurrentUser();
        const u = res?.data;
        if (u && isMounted) {
          const uid = u.id || u._id || '';
          const hydratedUser = {
            ...u,
            id: uid,
            name: u.name || 'User',
            email: u.email || '',
            role: u.role || 'employee',
            positionName: u.positionName || '',
            permissions: Array.isArray(u.permissions) ? u.permissions : [],
            modules: Array.isArray(u.modules) ? u.modules : ['core'],
            hospitalId: u.hospitalId || '',
            hospitalName: u.hospitalName || '',
            hospitalLocation: u.hospitalLocation || '',
            employeeId: u.employeeId || '',
          };

          saveAuthSession({ user: hydratedUser });
          dispatch(
            setAuthenticated({
              user: hydratedUser,
              accessToken: getAuthToken(),
            }),
          );
          setUserProfile(hydratedUser);
        }
      } catch {
        // ignore
      }
    };

    fetchUserProfile();

    let lastFetch = Date.now();
    const handleFocus = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastFetch > 60000
      ) {
        lastFetch = Date.now();
        fetchUserProfile();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      isMounted = false;
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, [dispatch]);

  return (
    <AppLayoutRoot>
      <AppNavbar
        userName={userProfile.name}
        userRole={userProfile.role}
        userPosition={userProfile.positionName}
        title={title}
        breadcrumb={breadcrumb}
        showMenu={isMobile}
        onMenuClick={() => setMobileOpen(true)}
      />

      <AppLayoutBody navbarHeight={NAVBAR_HEIGHT}>
        <AppSidebar
          user={userProfile}
          role={userProfile.role}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
          onLogout={onLogout}
        />

        <AppLayoutMain component="main" sidebarWidth={SIDEBAR_WIDTH}>
          <AppLayoutContentWrapper>{children}</AppLayoutContentWrapper>
        </AppLayoutMain>
      </AppLayoutBody>
    </AppLayoutRoot>
  );
};

export default AppLayout;
