import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { EditRounded } from '@mui/icons-material';
import auth from '../../../services/auth.service';
import AppLayout from '../../../wrapper/AppLayout';
import {
  AppInput,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';
import InitialsAvatar from '../../../components/InitialsAvatar';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import { EditProfileModal } from './modal';
import { profileStyles as sx } from './style';

/**
 * Formats ISO date to readable string (e.g., '12 Jan 2022')
 */
const formatJoinedDate = (dateStr) => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
};

/**
 * Returns dynamic list of accessible modules based on user's actual permissions and modules
 */
const getAccessibleModules = (role, userPermissions = [], userModules = []) => {
  if (role === 'super_admin') {
    return ['Dashboard', 'Hospitals'];
  }

  if (role === 'admin') {
    return [
      'Dashboard',
      'Hospital',
      'Structure',
      'Positions',
      'Employees',
      'Attendance',
      'Leave Management',
      'Roster',
      'Access Management',
    ];
  }

  const modules = [];

  if (Array.isArray(userModules) && userModules.includes('core')) {
    modules.push('Dashboard');
  }

  if (hasPermission(PERMISSIONS.HOSPITAL_VIEW, role, userPermissions)) {
    modules.push('Hospital');
  }

  if (hasPermission(PERMISSIONS.STRUCTURE_VIEW, role, userPermissions)) {
    modules.push('Structure');
  }

  if (hasPermission(PERMISSIONS.POSITION_VIEW, role, userPermissions)) {
    modules.push('Positions');
  }

  const effectiveModules = Array.isArray(userModules) ? userModules : [];
  if (effectiveModules.includes('hrms')) {
    if (hasPermission(PERMISSIONS.EMPLOYEE_VIEW, role, userPermissions)) {
      modules.push('Employees');
    }

    const hasAttendance = [
      PERMISSIONS.ATTENDANCE_VIEW_OWN,
      PERMISSIONS.ATTENDANCE_VIEW,
      PERMISSIONS.ATTENDANCE_MANAGE,
    ].some((p) => hasPermission(p, role, userPermissions));

    if (hasAttendance) {
      modules.push('Attendance');
    }

    const hasLeave = [
      PERMISSIONS.LEAVE_APPLY,
      PERMISSIONS.LEAVE_VIEW_OWN,
      PERMISSIONS.LEAVE_VIEW_WORKFORCE,
      PERMISSIONS.LEAVE_VIEW,
      PERMISSIONS.LEAVE_APPROVE,
      PERMISSIONS.LEAVE_MANAGE,
    ].some((p) => hasPermission(p, role, userPermissions));

    if (hasLeave) {
      modules.push('Leave Management');
    }

    const hasRoster = [
      PERMISSIONS.ROSTER_VIEW_OWN,
      PERMISSIONS.ROSTER_VIEW,
      PERMISSIONS.ROSTER_MANAGE,
    ].some((p) => hasPermission(p, role, userPermissions));

    if (hasRoster) {
      modules.push('Roster');
    }
  }

  if (hasPermission(PERMISSIONS.ACCESS_VIEW, role, userPermissions)) {
    modules.push('Access Management');
  }

  if (modules.length === 0) {
    modules.push('Dashboard');
  }

  return Array.from(new Set(modules));
};

const Profile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [modalInitialTab, setModalInitialTab] = useState(0);
  const [modalSessionKey, setModalSessionKey] = useState(0);
  const [successBanner, setSuccessBanner] = useState('');

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const response = await auth.me();
        if (!active) return;
        const userData = response?.data?.data || null;
        setProfile(userData);
        setError('');
      } catch (err) {
        if (!active) return;
        setProfile({
          name: localStorage.getItem('userName') || 'User',
          email: localStorage.getItem('userEmail') || '',
          role: localStorage.getItem('role') || 'admin',
          status: 'active',
        });
        setError(err?.response?.data?.message || '');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const handleOpenEditModal = (initialTab = 0) => {
    setSuccessBanner('');
    setModalInitialTab(initialTab);
    setModalSessionKey((prev) => prev + 1);
    setIsEditModalOpen(true);
  };

  const handleProfileUpdated = (updatedFields, successMessage) => {
    setProfile((prev) => ({
      ...prev,
      ...updatedFields,
    }));
    if (successMessage) {
      setSuccessBanner(successMessage);
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await auth.logout();
      }
    } catch (logoutError) {
      console.error('Logout error:', logoutError);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      localStorage.removeItem('role');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('positionName');
      localStorage.removeItem('permissions');
      localStorage.removeItem('modules');
      localStorage.removeItem('hospitalId');
      localStorage.removeItem('employeeId');
      navigate('/login');
    }
  };

  const accessibleModules = useMemo(() => {
    if (!profile) return [];
    return getAccessibleModules(
      profile.role,
      profile.permissions,
      profile.modules,
    );
  }, [profile]);

  const displayPosition =
    profile?.positionName ||
    (profile?.role === 'admin'
      ? 'HR Manager'
      : profile?.role === 'super_admin'
      ? 'Super Administrator'
      : 'Staff');

  if (loading) {
    return (
      <AppLayout onLogout={handleLogout}>
        <MainContentLoader />
      </AppLayout>
    );
  }

  return (
    <AppLayout onLogout={handleLogout}>
      <PageHeader
        title="My Profile"
        description="Your personal details, account, and module access."
        actions={
          <Button
            variant="contained"
            startIcon={<EditRounded />}
            onClick={() => handleOpenEditModal(0)}
            sx={sx.editButton}
          >
            Edit Profile
          </Button>
        }
      />

      {error && !profile && (
        <Alert severity="error" sx={sx.pageAlert}>
          {error}
        </Alert>
      )}

      {successBanner && (
        <Alert
          severity="success"
          onClose={() => setSuccessBanner('')}
          sx={sx.pageAlert}
        >
          {successBanner}
        </Alert>
      )}

      <Box sx={sx.gridContainer}>
        <Paper elevation={0} sx={sx.identityCard}>
          <Box sx={sx.avatarHeader}>
            <InitialsAvatar name={profile?.name} size={88} sx={sx.avatar} />

            <Typography variant="h6" sx={sx.displayName}>
              {profile?.name || 'User'}
            </Typography>

            <Typography variant="body2" sx={sx.positionText}>
              {displayPosition}
            </Typography>

            <Box sx={sx.statusPill}>
              {profile?.status
                ? profile.status.charAt(0).toUpperCase() +
                  profile.status.slice(1)
                : 'Active'}
            </Box>
          </Box>

          <Divider sx={sx.divider} />

          <Stack spacing={2} sx={{ width: '100%' }}>
            <Box sx={sx.metaRow}>
              <Typography variant="body2" sx={sx.metaLabel}>
                Employee ID
              </Typography>
              <Typography variant="body2" sx={sx.metaValue}>
                {profile?.employeeCode ||
                  (profile?.employeeId
                    ? String(profile.employeeId).slice(-6).toUpperCase()
                    : 'VHM-1000')}
              </Typography>
            </Box>

            <Box sx={sx.metaRow}>
              <Typography variant="body2" sx={sx.metaLabel}>
                System role
              </Typography>
              <Typography variant="body2" sx={sx.metaValue}>
                {profile?.role || 'admin'}
              </Typography>
            </Box>

            <Box sx={sx.metaRow}>
              <Typography variant="body2" sx={sx.metaLabel}>
                Joined
              </Typography>
              <Typography variant="body2" sx={sx.metaValue}>
                {formatJoinedDate(profile?.dateOfJoining || profile?.createdAt)}
              </Typography>
            </Box>
          </Stack>
        </Paper>

        <Paper elevation={0} sx={sx.detailsCard}>
          <Typography variant="h6" sx={sx.sectionHeading}>
            Personal details
          </Typography>

          <Box sx={sx.detailsGrid}>
            <Box>
              <Typography variant="caption" sx={sx.fieldLabel}>
                Full name
              </Typography>
              <AppInput
                value={profile?.name || ''}
                disabled
                fullWidth
                size="small"
              />
            </Box>

            <Box>
              <Typography variant="caption" sx={sx.fieldLabel}>
                Email
              </Typography>
              <AppInput
                value={profile?.email || ''}
                disabled
                fullWidth
                size="small"
              />
            </Box>

            <Box>
              <Typography variant="caption" sx={sx.fieldLabel}>
                Phone
              </Typography>
              <AppInput
                value={profile?.phone || '—'}
                disabled
                fullWidth
                size="small"
              />
            </Box>

            <Box>
              <Typography variant="caption" sx={sx.fieldLabel}>
                Gender
              </Typography>
              <AppInput
                value={
                  profile?.gender
                    ? profile.gender.charAt(0).toUpperCase() +
                      profile.gender.slice(1)
                    : '—'
                }
                disabled
                fullWidth
                size="small"
              />
            </Box>
          </Box>

          <Box sx={sx.modulesSection}>
            <Typography variant="h6" sx={sx.modulesHeading}>
              Module access
            </Typography>

            <Box sx={sx.modulesGrid}>
              {accessibleModules.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No module access assigned.
                </Typography>
              ) : (
                accessibleModules.map((mod) => (
                  <Box key={mod} sx={sx.moduleBadge}>
                    {mod}
                  </Box>
                ))
              )}
            </Box>
          </Box>
        </Paper>
      </Box>

      <EditProfileModal
        key={modalSessionKey}
        open={isEditModalOpen}
        initialTab={modalInitialTab}
        profile={profile}
        onClose={() => setIsEditModalOpen(false)}
        onProfileUpdated={handleProfileUpdated}
        onPasswordChanged={(msg) => setSuccessBanner(msg)}
      />
    </AppLayout>
  );
};

export default Profile;
