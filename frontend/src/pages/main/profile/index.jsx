import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Paper,
  Stack,
} from '@mui/material';
import {
  DeleteOutlineRounded,
  EditRounded,
  InfoOutlined,
  PolicyOutlined,
  PrivacyTipOutlined,
  RefreshRounded,
} from '@mui/icons-material';
import { routes } from '../../../navigation/routes';
import { useAppDispatch, useAppSelector } from '../../../redux';
import { updateAuthUser } from '../../../redux/reducer/auth';
import { getCurrentUser, normalizeApiError } from '../../../services/api';
import { useSnackbar } from '../../../theme/useSnackbar';
import { useFocusRefetch } from '../../../utils';
import { getAccessibleModules } from '../../../utils/permissions';
import { EditProfileModal } from './modal';
import { profileStyles as sx } from './styles';
import {
  AppAlert,
  AppButton,
  AppDivider,
  AppInput,
  AppText,
  InitialsAvatar,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';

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

const Profile = () => {
  const dispatch = useAppDispatch();
  const { showSnackbar } = useSnackbar();
  const reduxUser = useAppSelector((state) => state.auth.user);
  const [profile, setProfile] = useState(reduxUser);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!reduxUser);
  const [refreshing, setRefreshing] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [modalInitialTab, setModalInitialTab] = useState(0);
  const [modalSessionKey, setModalSessionKey] = useState(0);
  const [successBanner, setSuccessBanner] = useState('');
  const hasLoadedRef = useRef(Boolean(reduxUser));
  const reduxUserRef = useRef(reduxUser);

  useEffect(() => {
    reduxUserRef.current = reduxUser;
  }, [reduxUser]);

  const loadProfile = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (!hasLoadedRef.current && !reduxUserRef.current) {
        setLoading(true);
      }
      const response = await getCurrentUser({ force: true });
      const userData = response?.data || null;
      if (userData) {
        setProfile(userData);
        dispatch(updateAuthUser(userData));
      }
      hasLoadedRef.current = true;
      setError('');
    } catch (err) {
      setProfile(
        reduxUserRef.current || {
          name: localStorage.getItem('userName') || 'User',
          email: localStorage.getItem('userEmail') || '',
          role: localStorage.getItem('role') || 'admin',
          status: 'active',
        },
      );
      setError(normalizeApiError(err).message || '');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [dispatch]);

  const refetchProfile = useCallback(() => {
    loadProfile(false);
  }, [loadProfile]);

  useFocusRefetch(refetchProfile);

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
    dispatch(updateAuthUser(updatedFields));
    if (successMessage) {
      setSuccessBanner(successMessage);
      showSnackbar(successMessage, 'success');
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
    return <MainContentLoader />;
  }

  return (
    <>
      <PageHeader
        title="My Profile"
        description="Your personal details, account, and module access."
        actions={
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <AppButton
              variant="outlined"
              size="small"
              startIcon={<RefreshRounded />}
              onClick={() => loadProfile(true)}
              loading={refreshing}
            >
              Refresh
            </AppButton>
            <AppButton
              variant="primary"
              startIcon={<EditRounded />}
              onClick={() => handleOpenEditModal(0)}
            >
              Edit Profile
            </AppButton>
          </Stack>
        }
      />

      {error && !profile && (
        <AppAlert severity="error" sx={sx.pageAlert}>
          {error}
        </AppAlert>
      )}

      {successBanner && (
        <AppAlert
          severity="success"
          onClose={() => setSuccessBanner('')}
          sx={sx.pageAlert}
        >
          {successBanner}
        </AppAlert>
      )}

      <Box sx={sx.gridContainer}>
        <Paper elevation={0} sx={sx.identityCard}>
          <Box sx={sx.avatarHeader}>
            <InitialsAvatar name={profile?.name} size={88} sx={sx.avatar} />

            <AppText variant="h6" sx={sx.displayName}>
              {profile?.name || 'User'}
            </AppText>

            <AppText variant="body2" sx={sx.positionText}>
              {displayPosition}
            </AppText>

            <Box sx={sx.statusPill}>
              {profile?.status
                ? profile.status.charAt(0).toUpperCase() +
                  profile.status.slice(1)
                : 'Active'}
            </Box>
          </Box>

          <AppDivider sx={sx.divider} />

          <Stack spacing={2} sx={{ width: '100%' }}>
            <Box sx={sx.metaRow}>
              <AppText variant="body2" sx={sx.metaLabel}>
                Employee ID
              </AppText>
              <AppText variant="body2" sx={sx.metaValue}>
                {profile?.employeeCode ||
                  (profile?.employeeId
                    ? String(profile.employeeId).slice(-6).toUpperCase()
                    : 'VHM-1000')}
              </AppText>
            </Box>

            <Box sx={sx.metaRow}>
              <AppText variant="body2" sx={sx.metaLabel}>
                System role
              </AppText>
              <AppText variant="body2" sx={sx.metaValue}>
                {profile?.role || 'admin'}
              </AppText>
            </Box>

            <Box sx={sx.metaRow}>
              <AppText variant="body2" sx={sx.metaLabel}>
                Joined
              </AppText>
              <AppText variant="body2" sx={sx.metaValue}>
                {formatJoinedDate(profile?.dateOfJoining || profile?.createdAt)}
              </AppText>
            </Box>
          </Stack>
        </Paper>

        <Paper elevation={0} sx={sx.detailsCard}>
          <AppText variant="h6" sx={sx.sectionHeading}>
            Personal details
          </AppText>

          <Box sx={sx.detailsGrid}>
            <Box>
              <AppText variant="caption" sx={sx.fieldLabel}>
                Full name
              </AppText>
              <AppInput
                value={profile?.name || ''}
                disabled
                fullWidth
                size="small"
              />
            </Box>

            <Box>
              <AppText variant="caption" sx={sx.fieldLabel}>
                Email
              </AppText>
              <AppInput
                value={profile?.email || ''}
                disabled
                fullWidth
                size="small"
              />
            </Box>

            <Box>
              <AppText variant="caption" sx={sx.fieldLabel}>
                Phone
              </AppText>
              <AppInput
                value={profile?.phone || '—'}
                disabled
                fullWidth
                size="small"
              />
            </Box>

            <Box>
              <AppText variant="caption" sx={sx.fieldLabel}>
                Gender
              </AppText>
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

            <Box>
              <AppText variant="caption" sx={sx.fieldLabel}>
                Aadhar card no
              </AppText>
              <AppInput
                value={profile?.aadharNumber || '—'}
                disabled
                fullWidth
                size="small"
              />
            </Box>

            <Box>
              <AppText variant="caption" sx={sx.fieldLabel}>
                Registration no
              </AppText>
              <AppInput
                value={profile?.registrationNumber || '—'}
                disabled
                fullWidth
                size="small"
              />
            </Box>

            <Box sx={sx.fullSpanField}>
              <AppText variant="caption" sx={sx.fieldLabel}>
                Address
              </AppText>
              <AppInput
                value={profile?.address || '—'}
                disabled
                fullWidth
                multiline
                minRows={2}
                size="small"
              />
            </Box>
          </Box>

          <Box sx={sx.modulesSection}>
            <AppText variant="h6" sx={sx.modulesHeading}>
              Module access
            </AppText>

            <Box sx={sx.modulesGrid}>
              {accessibleModules.length === 0 ? (
                <AppText variant="body2" color="text.secondary">
                  No module access assigned.
                </AppText>
              ) : (
                accessibleModules.map((mod) => (
                  <Box key={mod} sx={sx.moduleBadge}>
                    {mod}
                  </Box>
                ))
              )}
            </Box>
          </Box>

          <Box sx={sx.modulesSection}>
            <AppText variant="h6" sx={sx.modulesHeading}>
              About, Privacy &amp; Account
            </AppText>

            <Box sx={sx.legalActionsRow}>
              <AppButton
                component={RouterLink}
                to={routes.public.about}
                variant="outlined"
                size="small"
                startIcon={<InfoOutlined fontSize="small" />}
              >
                About Us
              </AppButton>
              <AppButton
                component={RouterLink}
                to={routes.public.privacy}
                variant="outlined"
                size="small"
                startIcon={<PrivacyTipOutlined fontSize="small" />}
              >
                Privacy Policy
              </AppButton>
              <AppButton
                component={RouterLink}
                to={routes.public.terms}
                variant="outlined"
                size="small"
                startIcon={<PolicyOutlined fontSize="small" />}
              >
                Terms &amp; Policies
              </AppButton>
              <AppButton
                component={RouterLink}
                to={routes.public.deleteAccount}
                variant="outlined"
                size="small"
                startIcon={<DeleteOutlineRounded fontSize="small" />}
              >
                Request Account Deletion
              </AppButton>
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
        onPasswordChanged={(msg) => {
          setSuccessBanner(msg);
          if (msg) showSnackbar(msg, 'success');
        }}
      />
    </>
  );
};

export default Profile;
