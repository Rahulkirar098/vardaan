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
import auth from '../../../services/auth.service';
import hospitalService from '../../../services/hospital.service';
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
  const { showSnackbar } = useSnackbar();
  const isAdmin = localStorage.getItem('role') === 'admin';
  const canEditHospital =
    isAdmin && hasPermission(PERMISSIONS.HOSPITAL_UPDATE);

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
        const overviewResponse = await hospitalService.getOverview();
        const overviewData = overviewResponse?.data?.data;
        setHospital(overviewData?.hospital || null);
        setStats(overviewData?.stats || { totalEmployees: 0, hrCount: 0 });
        return;
      }

      const hospitalResponse = await hospitalService
        .getMyHospital()
        .catch((err) => {
          if (err?.response?.status === 404) {
            return { data: { data: null } };
          }
          throw err;
        });

      setHospital(hospitalResponse?.data?.data || null);
      setStats({ totalEmployees: 0, hrCount: 0 });
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Unable to load hospital information.',
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchHospital();
  }, [fetchHospital]);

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
      localStorage.removeItem('role');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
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
