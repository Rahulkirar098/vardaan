import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import { ArrowForwardRounded, LocalHospitalRounded, VisibilityRounded } from '@mui/icons-material';
import superAdmin from '../../services/superAdmin.service';
import auth from '../../services/auth.service';
import AppLayout from '../../wrapper/AppLayout';
import KPIGrid from '../../wrapper/KPIGrid';
import { AppButton, MainContentLoader, PageHeader, KPICard } from '../../components/common';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import GlassCard from '../../components/GlassCard';
import ErrorState from '../../components/ErrorState';
import { colors, uiStyles } from '../../theme/tokens';
import { getSuperAdminHospitalDetailsPath } from '../../utils/superAdminNavigation';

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
  const [error, setError] = useState('');

  const fetchHospitals = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await superAdmin.getHospitals();
      setHospitals(response?.data?.data || []);
    } catch (err) {
      console.error('Super Admin fetch error:', err);
      setError(err?.response?.data?.message || 'Unable to load platform dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  const activeCount = useMemo(
    () => hospitals.filter((hospital) => (hospital?.status || 'active') === 'active').length,
    [hospitals],
  );

  const pendingSetupCount = useMemo(
    () => Math.max(hospitals.length - activeCount, 0),
    [hospitals.length, activeCount],
  );

  const recentHospitals = useMemo(
    () => hospitals.slice(0, 5),
    [hospitals],
  );

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await auth.logout();
      }
    } catch (logoutError) {
      console.error('Super admin logout error:', logoutError);
    } finally {
      localStorage.clear();
      navigate('/login');
    }
  };

  return (
    <AppLayout onLogout={handleLogout}>
        <PageHeader
          title={`${getGreeting()}, ${userName}`}
          description="Platform overview of registered hospitals and system operations."
        />

        {error && <ErrorState message={error} onRetry={fetchHospitals} />}

        {loading ? (
          <MainContentLoader />
        ) : (
          <>
            {/* KPI Summary Grid */}
            <KPIGrid>
              <KPICard
                title="Total Hospitals"
                value={hospitals.length}
                footer={<StatusBadge status="active" label="Registered Platform Hospitals" />}
              />

              <KPICard
                title="Active Hospitals"
                value={activeCount}
                footer={<StatusBadge status={activeCount ? 'active' : 'inactive'} label={activeCount ? 'Operational' : 'None'} />}
              />

              <KPICard
                title="Pending Setup"
                value={pendingSetupCount}
                footer={<StatusBadge status={pendingSetupCount ? 'pending' : 'inactive'} label={pendingSetupCount ? 'Needs Setup' : 'All Set'} />}
              />
            </KPIGrid>

            {/* Registered Hospitals Recent Overview */}
            <Stack spacing={2}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={1.5}
              >
                <Box>
                  <Typography variant="h6" sx={uiStyles.sectionHeading}>
                    Registered Hospitals
                  </Typography>
                  <Typography variant="body2" sx={uiStyles.sectionSubheading}>
                    Overview of hospitals configured on the platform.
                  </Typography>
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
                <GlassCard sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center' }}>
                  <Typography variant="body2" sx={{ color: colors.secondaryText }}>
                    No hospitals registered yet.
                  </Typography>
                </GlassCard>
              ) : (
                <DataTable
                  columns={[
                    {
                      key: 'name',
                      label: 'Hospital Name',
                      renderCell: (row) => (
                        <Typography variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
                          {row.name}
                        </Typography>
                      ),
                    },
                    {
                      key: 'code',
                      label: 'Code',
                      renderCell: (row) => (
                        <Chip label={row.code || 'N/A'} size="small" variant="outlined" />
                      ),
                    },
                    {
                      key: 'status',
                      label: 'Status',
                      renderCell: (row) => <StatusBadge status={row.status || 'active'} />,
                    },
                    {
                      key: 'createdAt',
                      label: 'Created Date',
                      renderCell: (row) => (
                        <Typography variant="body2" sx={{ color: colors.secondaryText }}>
                          {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A'}
                        </Typography>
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
    </AppLayout>
  );
};

export default SuperAdminDashboard;
