import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Chip, Stack } from '@mui/material';
import {
  ArrowForwardRounded,
  LocalHospitalRounded,
  RefreshRounded,
  VisibilityRounded,
} from '@mui/icons-material';
import { KPIGrid } from '../../../layout';
import { getHospitals, normalizeApiError } from '../../../services/api';
import { colors, uiStyles } from '../../../theme/tokens';
import { useFocusRefetch } from '../../../utils';
import { getSuperAdminHospitalDetailsPath } from '../../../utils/superAdminNavigation';
import {
  AppButton,
  AppText,
  DataTable,
  ErrorState,
  GlassCard,
  KPICard,
  MainContentLoader,
  PageHeader,
  StatusBadge,
} from '../../../components/common';
import { superAdminStyles as sx } from './styles';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const SuperAdminDashboard = () => {
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName') || 'Super Admin';
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const hasLoadedRef = useRef(false);

  const fetchHospitals = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setLoading(true);
      }
      setError('');
      const response = await getHospitals();
      setHospitals(response?.data || []);
      hasLoadedRef.current = true;
    } catch (err) {
      console.error('Super Admin fetch error:', err);
      setError(
        normalizeApiError(err).message || 'Unable to load platform dashboard.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const refetchHospitals = useCallback(() => {
    fetchHospitals(false);
  }, [fetchHospitals]);

  useFocusRefetch(refetchHospitals);

  const activeCount = useMemo(
    () =>
      hospitals.filter(
        (hospital) => (hospital?.status || 'active') === 'active',
      ).length,
    [hospitals],
  );

  const pendingSetupCount = useMemo(
    () => Math.max(hospitals.length - activeCount, 0),
    [hospitals.length, activeCount],
  );

  const recentHospitals = useMemo(() => hospitals.slice(0, 5), [hospitals]);

  return (
    <>
      <PageHeader
        title={`${getGreeting()}, ${userName}`}
        description="Platform overview of registered hospitals and system operations."
        actions={
          <AppButton
            variant="outlined"
            size="small"
            startIcon={<RefreshRounded />}
            onClick={() => fetchHospitals(true)}
            loading={refreshing}
          >
            Refresh
          </AppButton>
        }
      />

      {error && (
        <ErrorState message={error} onRetry={() => fetchHospitals(true)} />
      )}

      {loading ? (
        <MainContentLoader />
      ) : (
        <>
          <KPIGrid>
            <KPICard
              title="Total Hospitals"
              value={hospitals.length}
              footer={
                <StatusBadge
                  status="active"
                  label="Registered Platform Hospitals"
                />
              }
            />

            <KPICard
              title="Active Hospitals"
              value={activeCount}
              footer={
                <StatusBadge
                  status={activeCount ? 'active' : 'inactive'}
                  label={activeCount ? 'Operational' : 'None'}
                />
              }
            />

            <KPICard
              title="Pending Setup"
              value={pendingSetupCount}
              footer={
                <StatusBadge
                  status={pendingSetupCount ? 'pending' : 'inactive'}
                  label={pendingSetupCount ? 'Needs Setup' : 'All Set'}
                />
              }
            />
          </KPIGrid>

          <Stack spacing={2}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={1.5}
            >
              <Box>
                <AppText variant="h6" sx={uiStyles.sectionHeading}>
                  Registered Hospitals
                </AppText>
                <AppText variant="body2" sx={uiStyles.sectionSubheading}>
                  Overview of hospitals configured on the platform.
                </AppText>
              </Box>

              <AppButton
                variant="primary"
                size="small"
                startIcon={<LocalHospitalRounded />}
                endIcon={<ArrowForwardRounded fontSize="small" />}
                onClick={() => navigate('/super-admin/hospitals')}
              >
                View All Hospitals
              </AppButton>
            </Stack>

            {recentHospitals.length === 0 ? (
              <GlassCard sx={sx.emptyCard}>
                <AppText variant="body2" sx={{ color: colors.secondaryText }}>
                  No hospitals registered yet.
                </AppText>
              </GlassCard>
            ) : (
              <DataTable
                columns={[
                  {
                    key: 'name',
                    label: 'Hospital Name',
                    renderCell: (row) => (
                      <AppText variant="body2" sx={sx.hospitalNameText}>
                        {row.name}
                      </AppText>
                    ),
                  },
                  {
                    key: 'code',
                    label: 'Code',
                    renderCell: (row) => (
                      <Chip
                        label={row.code || 'N/A'}
                        size="small"
                        variant="outlined"
                      />
                    ),
                  },
                  {
                    key: 'status',
                    label: 'Status',
                    renderCell: (row) => (
                      <StatusBadge status={row.status || 'active'} />
                    ),
                  },
                  {
                    key: 'createdAt',
                    label: 'Created Date',
                    renderCell: (row) => (
                      <AppText
                        variant="body2"
                        sx={{ color: colors.secondaryText }}
                      >
                        {row.createdAt
                          ? new Date(row.createdAt).toLocaleDateString()
                          : 'N/A'}
                      </AppText>
                    ),
                  },
                ]}
                rows={recentHospitals}
                getRowKey={(h) => h.id || h._id}
                pagination={false}
                renderActions={(h) => (
                  <AppButton
                    size="small"
                    variant="secondary"
                    startIcon={<VisibilityRounded fontSize="small" />}
                    onClick={() => navigate(getSuperAdminHospitalDetailsPath(h))}
                  >
                    View
                  </AppButton>
                )}
              />
            )}
          </Stack>
        </>
      )}
    </>
  );
};

export default SuperAdminDashboard;
