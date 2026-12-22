import { useCallback, useRef, useState } from 'react';
import { Box, Stack } from '@mui/material';
import {
  CheckCircleOutlineRounded,
  EditRounded,
  GroupRounded,
  LocalHospitalRounded,
  RefreshRounded,
} from '@mui/icons-material';
import {
  AppButton,
  KPICard,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';
import { EmptyState } from '../../../components/common';
import { ErrorState } from '../../../components/common';
import { GlassCard } from '../../../components/common';
import { InfoRow } from '../../../components/common';
import { SectionCard } from '../../../components/common';
import { StatusBadge } from '../../../components/common';
import { useAppDispatch, useAppSelector } from '../../../redux';
import { updateAuthUser } from '../../../redux/reducer/auth';
import {
  getHospitalOverview,
  getMyHospital,
  normalizeApiError,
} from '../../../services/api';
import { useSnackbar } from '../../../theme/useSnackbar';
import { useFocusRefetch } from '../../../utils';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import { KPIGrid } from '../../../layout';
import { CreateHospitalModal, EditHospitalModal } from './modal';
import { getTimezoneDisplay, hospitalStyles as sx } from './styles';

const formatStatus = (status) => {
  if (!status) return 'Active';
  return String(status).charAt(0).toUpperCase() + String(status).slice(1);
};

const Hospital = () => {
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
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const hasLoadedRef = useRef(false);

  const fetchHospital = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setLoading(true);
      }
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
        hasLoadedRef.current = true;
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
      hasLoadedRef.current = true;
    } catch (err) {
      setError(
        normalizeApiError(err).message ||
          'Unable to load hospital information.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [dispatch, isAdmin]);

  const refetchHospital = useCallback(() => {
    fetchHospital(false);
  }, [fetchHospital]);

  useFocusRefetch(refetchHospital);

  const handleModalSuccess = async (_res, successMessage) => {
    if (successMessage) {
      showSnackbar(successMessage, 'success');
    }
    await fetchHospital(true);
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
    <>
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
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <AppButton
                  variant="outlined"
                  size="small"
                  startIcon={<RefreshRounded />}
                  onClick={() => fetchHospital(true)}
                  loading={refreshing}
                >
                  Refresh
                </AppButton>
                {hospital && canEditHospital && (
                  <AppButton
                    variant="secondary"
                    startIcon={<EditRounded />}
                    onClick={() => setEditOpen(true)}
                  >
                    Edit Hospital
                  </AppButton>
                )}
              </Stack>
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
    </>
  );
};

export default Hospital;
