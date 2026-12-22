import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box } from '@mui/material';
import {
  CheckCircleOutlineRounded,
  EditRounded,
  GroupRounded,
  LocalHospitalRounded,
} from '@mui/icons-material';
import {
  AppButton,
  KPICard,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';
import EmptyState from '../../../components/EmptyState';
import ErrorState from '../../../components/ErrorState';
import GlassCard from '../../../components/GlassCard';
import InfoRow from '../../../components/InfoRow';
import SectionCard from '../../../components/SectionCard';
import StatusBadge from '../../../components/StatusBadge';
import { useAppDispatch, useAppSelector } from '../../../redux';
import { setUnauthenticated, updateAuthUser } from '../../../redux/reducer/auth';
import {
  getHospitalOverview,
  getMyHospital,
  logout,
  normalizeApiError,
} from '../../../services/api';
import { clearAuthSession, getAuthToken } from '../../../services/storage';
import { useSnackbar } from '../../../theme/SnackbarProvider';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import AppLayout from '../../../wrapper/AppLayout';
import KPIGrid from '../../../wrapper/KPIGrid';
import { CreateHospitalModal, EditHospitalModal } from './modal';
import { getTimezoneDisplay, hospitalStyles as sx } from './style';

const formatStatus = (status) => {
  if (!status) return 'Active';
  return String(status).charAt(0).toUpperCase() + String(status).slice(1);
};

const Hospital = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { showSnackbar } = useSnackbar();
  const isAdmin = (user?.role || localStorage.getItem('role')) === 'admin';
  const canEditHospital =
    isAdmin &&
    hasPermission(PERMISSIONS.HOSPITAL_UPDATE, user?.role, user?.permissions);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [hospital, setHospital] = useState(null);
  const [stats, setStats] = useState({ totalEmployees: 0, hrCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHospital = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      if (isAdmin) {
        const overviewResponse = await getHospitalOverview();
        const overviewData = overviewResponse?.data;
        const nextHospital = overviewData?.hospital || null;
        setHospital(nextHospital);
        setStats(overviewData?.stats || { totalEmployees: 0, hrCount: 0 });
        if (nextHospital?.name?.trim()) {
          localStorage.setItem('hospitalName', nextHospital.name.trim());
          dispatch(updateAuthUser({ hospitalName: nextHospital.name.trim() }));
        }
        return;
      }

      const hospitalResponse = await getMyHospital().catch((err) => {
        if (err?.statusCode === 404) {
          return { data: null };
        }
        throw err;
      });

      const nextHospital = hospitalResponse?.data || null;
      setHospital(nextHospital);
      setStats({ totalEmployees: 0, hrCount: 0 });
      if (nextHospital?.name?.trim()) {
        localStorage.setItem('hospitalName', nextHospital.name.trim());
        dispatch(updateAuthUser({ hospitalName: nextHospital.name.trim() }));
      }
    } catch (err) {
      setError(
        normalizeApiError(err).message ||
          'Unable to load hospital information.',
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch, isAdmin]);

  useEffect(() => {
    fetchHospital();
  }, [fetchHospital]);

  const handleLogout = async () => {
    try {
      const token = getAuthToken();
      if (token) {
        await logout();
      }
    } catch (logoutError) {
      console.error('Logout error:', logoutError);
    } finally {
      clearAuthSession();
      dispatch(setUnauthenticated());
      navigate('/login');
    }
  };

  const handleModalSuccess = async (_res, successMessage) => {
    if (successMessage) {
      showSnackbar(successMessage, 'success');
    }
    await fetchHospital();
  };

  const location =
    [hospital?.address?.city, hospital?.address?.state]
      .filter(Boolean)
      .join(', ') || 'Not provided';
  const streetAddress = [
    hospital?.address?.addressLine1,
    hospital?.address?.addressLine2,
    hospital?.address?.country,
    hospital?.address?.pincode,
  ]
    .filter((part) => Boolean(part?.trim()))
    .join(', ');
  const timezoneDisplay = getTimezoneDisplay(hospital?.timezone);
  const workforceCount =
    stats.totalEmployees ?? stats.employeeCount ?? stats.hrCount ?? 0;

  return (
    <AppLayout onLogout={handleLogout}>
      {loading ? (
        <MainContentLoader />
      ) : (
        <>
          <PageHeader
            title="Hospital"
            description={
              canEditHospital
                ? 'Manage your hospital profile and information.'
                : 'View your hospital profile and information.'
            }
            actions={
              hospital && canEditHospital ? (
                <AppButton
                  variant="secondary"
                  startIcon={<EditRounded />}
                  onClick={() => setEditOpen(true)}
                >
                  Edit Hospital
                </AppButton>
              ) : null
            }
          />

          {error ? (
            <ErrorState message={error} onRetry={fetchHospital} />
          ) : !hospital ? (
            <GlassCard sx={sx.emptyCard}>
              <EmptyState
                icon={LocalHospitalRounded}
                title={
                  canEditHospital
                    ? 'Set up your hospital'
                    : 'No hospital assigned'
                }
                description={
                  canEditHospital
                    ? 'Create your hospital profile to start managing your facility.'
                    : 'Your account is not linked to a hospital yet.'
                }
                actionLabel={canEditHospital ? 'Create Hospital' : undefined}
                onAction={
                  canEditHospital ? () => setCreateOpen(true) : undefined
                }
              />
            </GlassCard>
          ) : (
            <>
              {isAdmin && (
                <KPIGrid>
                  <KPICard
                    title="Workforce"
                    value={workforceCount}
                    footer="All employees"
                    icon={GroupRounded}
                  />
                  <KPICard
                    title="Status"
                    value={formatStatus(hospital.status)}
                    footer="Currently operational"
                    icon={CheckCircleOutlineRounded}
                  />
                </KPIGrid>
              )}

              <SectionCard
                title="Hospital Information"
                action={<StatusBadge status={hospital.status} />}
              >
                <Box sx={sx.infoList}>
                  <InfoRow label="Hospital Name" value={hospital.name} />
                  <InfoRow label="Hospital Code" value={hospital.code} />
                  <InfoRow
                    label="Registration No."
                    value={hospital.registrationNumber}
                  />
                  <InfoRow label="Timezone" value={timezoneDisplay} />
                  <InfoRow label="Phone" value={hospital.contact?.phone} />
                  <InfoRow label="Email" value={hospital.contact?.email} />
                  <InfoRow label="Website" value={hospital.contact?.website} />
                  <InfoRow label="Location" value={location} />
                  {streetAddress ? (
                    <InfoRow label="Address" value={streetAddress} />
                  ) : null}
                </Box>
              </SectionCard>
            </>
          )}
        </>
      )}

      {canEditHospital && (
        <>
          <CreateHospitalModal
            open={createOpen}
            onClose={() => setCreateOpen(false)}
            onSuccess={handleModalSuccess}
          />
          <EditHospitalModal
            open={editOpen}
            hospital={hospital}
            onClose={() => setEditOpen(false)}
            onSuccess={handleModalSuccess}
          />
        </>
      )}
    </AppLayout>
  );
};

export default Hospital;
