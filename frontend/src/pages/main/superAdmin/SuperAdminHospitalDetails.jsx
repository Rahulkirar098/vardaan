import { useCallback, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Stack } from '@mui/material';
import { ArrowBackRounded, RefreshRounded } from '@mui/icons-material';
import { getHospitalById, normalizeApiError } from '../../../services/api';
import { useFocusRefetch } from '../../../utils';
import {
  AppAlert,
  AppButton,
  ErrorState,
  InfoRow,
  MainContentLoader,
  PageHeader,
  SectionCard,
  StatusBadge,
} from '../../../components/common';
import { superAdminStyles as sx } from './styles';

const formatStatus = (status) => {
  if (!status) return 'Active';
  return String(status).charAt(0).toUpperCase() + String(status).slice(1);
};

const HospitalDetails = () => {
  const navigate = useNavigate();
  const { hospitalId } = useParams();
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const hasLoadedRef = useRef(false);

  const fetchHospital = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else if (!hasLoadedRef.current) {
          setLoading(true);
        }
        const response = await getHospitalById(hospitalId);
        setHospital(response?.data || null);
        setError('');
        hasLoadedRef.current = true;
      } catch (err) {
        setError(
          normalizeApiError(err).message || 'Unable to load hospital details.',
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [hospitalId],
  );

  const refetchHospital = useCallback(() => {
    fetchHospital(false);
  }, [fetchHospital]);

  useFocusRefetch(refetchHospital);

  const admin = hospital?.createdBy || {};
  const contact = hospital?.contact || {};
  const address = hospital?.address || {};

  if (loading) {
    return <MainContentLoader />;
  }
  if (error) {
    return <ErrorState message={error} onRetry={() => fetchHospital(true)} />;
  }
  if (!hospital) {
    return <AppAlert severity="warning">Hospital not found.</AppAlert>;
  }

  return (
    <>
      <PageHeader
        breadcrumb={
          <AppButton
            variant="text"
            size="small"
            startIcon={<ArrowBackRounded fontSize="small" />}
            onClick={() => navigate('/super-admin/hospitals')}
            sx={sx.backButton}
          >
            Back to Hospitals
          </AppButton>
        }
        title={hospital.name}
        description={`Hospital Code · ${hospital.code || 'N/A'}`}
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
            <StatusBadge status={hospital.status} />
          </Stack>
        }
      />

      <Box sx={sx.detailsGrid}>
        <SectionCard title="Hospital Details">
          <InfoRow label="Hospital Name" value={hospital.name} />
          <InfoRow label="Code" value={hospital.code} />
          <InfoRow
            label="Registration Number"
            value={hospital.registrationNumber}
          />
          <InfoRow label="Status" value={formatStatus(hospital.status)} />
        </SectionCard>

        <SectionCard title="Contact">
          <InfoRow label="Phone" value={contact.phone} />
          <InfoRow label="Email" value={contact.email} />
          <InfoRow label="Website" value={contact.website} />
        </SectionCard>

        <SectionCard title="Address">
          <InfoRow label="Address Line 1" value={address.addressLine1} />
          <InfoRow label="Address Line 2" value={address.addressLine2} />
          <InfoRow
            label="City / State"
            value={[address.city, address.state].filter(Boolean).join(', ')}
          />
          <InfoRow
            label="Country / Pincode"
            value={[address.country || 'India', address.pincode]
              .filter(Boolean)
              .join(', ')}
          />
        </SectionCard>

        <SectionCard title="Hospital Admin">
          <InfoRow label="Name" value={admin.name} />
          <InfoRow label="Email" value={admin.email} />
          <InfoRow label="Phone" value={admin.phone} />
          <InfoRow label="Status" value={formatStatus(admin.status)} />
        </SectionCard>
      </Box>
    </>
  );
};

export default HospitalDetails;
