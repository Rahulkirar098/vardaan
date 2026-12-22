import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Stack } from '@mui/material';
import {
  LocalHospitalRounded,
  RefreshRounded,
  VisibilityRounded,
} from '@mui/icons-material';
import { KPIGrid } from '../../../layout';
import { getHospitals, normalizeApiError } from '../../../services/api';
import { uiStyles } from '../../../theme/tokens';
import { useFocusRefetch } from '../../../utils';
import { getSuperAdminHospitalDetailsPath } from '../../../utils/superAdminNavigation';
import {
  AppButton,
  AppSearchInput,
  AppText,
  DataTable,
  ErrorState,
  KPICard,
  MainContentLoader,
  PageHeader,
  StatusBadge,
} from '../../../components/common';
import { superAdminStyles as sx } from './styles';

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const Hospitals = () => {
  const navigate = useNavigate();
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const hasLoadedRef = useRef(false);

  const fetchHospitals = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setLoading(true);
      }
      const response = await getHospitals();
      setHospitals(response?.data || []);
      setError('');
      hasLoadedRef.current = true;
    } catch (err) {
      setError(normalizeApiError(err).message || 'Unable to load hospitals.');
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

  const filteredHospitals = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return hospitals;

    return hospitals.filter((hospital) => {
      const admin = hospital?.createdBy || {};

      return [hospital?.name, hospital?.code, admin?.name, admin?.email]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [hospitals, search]);

  const columns = [
    {
      key: 'name',
      label: 'Hospital',
      renderCell: (row) => (
        <AppText variant="body2" sx={sx.hospitalNameText}>
          {row?.name || '—'}
        </AppText>
      ),
    },
    {
      key: 'code',
      label: 'Code',
      renderCell: (row) => (
        <AppText variant="body2" sx={sx.codeText}>
          {row?.code || '—'}
        </AppText>
      ),
    },
    {
      key: 'admin',
      label: 'Admin',
      renderCell: (row) => {
        const admin = row?.createdBy || {};

        if (!admin?.name && !admin?.email) return null;

        return (
          <Box>
            <AppText variant="body2" sx={sx.adminNameText}>
              {admin?.name || 'Unknown Admin'}
            </AppText>
            {admin?.email && (
              <AppText
                variant="caption"
                color="text.secondary"
                noWrap
                sx={sx.adminEmailText}
              >
                {admin.email}
              </AppText>
            )}
          </Box>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      renderCell: (row) => <StatusBadge status={row?.status} />,
    },
    {
      key: 'createdAt',
      label: 'Created',
      renderCell: (row) => (
        <AppText variant="body2" color="text.secondary">
          {formatDate(row?.createdAt)}
        </AppText>
      ),
    },
  ];

  if (loading) {
    return <MainContentLoader />;
  }

  return (
    <>
      <PageHeader
        title="Hospitals"
        description="Monitor hospitals across the platform."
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

      <KPIGrid>
        <KPICard
          title="Total Hospitals"
          value={hospitals.length}
          footer="Registered facilities"
        />
        <KPICard
          title="Active Hospitals"
          value={activeCount}
          footer="Currently operational"
        />
        <KPICard
          title="Pending Setup"
          value={Math.max(hospitals.length - activeCount, 0)}
          footer="Awaiting completion"
        />
      </KPIGrid>

      <Box sx={sx.searchBox}>
        <AppSearchInput
          size="small"
          placeholder="Search hospitals, codes or admin"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </Box>

      {error && (
        <ErrorState message={error} onRetry={() => fetchHospitals(true)} />
      )}

      <Stack spacing={2}>
        <Stack direction="row" sx={sx.sectionHeader}>
          <AppText variant="h6" sx={uiStyles.sectionHeading}>
            All Hospitals
          </AppText>
          <AppText variant="body2" sx={sx.sectionCount}>
            {`${filteredHospitals.length} of ${hospitals.length}`}
          </AppText>
        </Stack>

        <DataTable
          columns={columns}
          rows={filteredHospitals}
          getRowKey={(row) => row?.id || row?._id}
          loading={loading}
          emptyIcon={LocalHospitalRounded}
          emptyTitle={search ? 'No matching hospitals' : 'No hospitals found'}
          emptyDescription={
            search
              ? 'Try a different hospital name, code or admin.'
              : 'Hospitals created by Admins will appear here.'
          }
          renderActions={(row) => (
            <AppButton
              size="small"
              variant="secondary"
              startIcon={<VisibilityRounded fontSize="small" />}
              onClick={() => navigate(getSuperAdminHospitalDetailsPath(row))}
            >
              View
            </AppButton>
          )}
        />
      </Stack>
    </>
  );
};

export default Hospitals;
