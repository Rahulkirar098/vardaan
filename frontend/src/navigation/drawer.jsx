import { useNavigate, Outlet } from 'react-router-dom';
import { AppLayout } from '../layout';
import { useAppDispatch } from '../redux';
import { setUnauthenticated } from '../redux/reducer/auth';
import { logout } from '../services/api';
import { clearAuthSession, getAuthToken } from '../services/storage';

function MainDrawer() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const handleLogout = async () => {
    try {
      const token = getAuthToken();
      if (token) {
        await logout();
      }
    } catch {
      // Ignore API logout failures and clear local session cleanly.
    } finally {
      clearAuthSession();
      dispatch(setUnauthenticated());
      navigate('/login');
    }
  };

  return (
    <AppLayout onLogout={handleLogout}>
      <Outlet />
    </AppLayout>
  );
}

export default MainDrawer;
