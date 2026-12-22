import { useCallback, useEffect, useState } from 'react';
import { AddRounded } from '@mui/icons-material';
import {
  AppButton,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';
import ErrorState from '../../../components/ErrorState';
import { useAppSelector } from '../../../redux';
import {
  getPositions,
  normalizeApiError,
  updatePositionStatus,
} from '../../../services/api';
import { useSnackbar } from '../../../theme/SnackbarProvider';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import AppLayout from '../../../wrapper/AppLayout';
import { PositionKpis, PositionTable } from './components';
import {
  CreatePositionModal,
  EditPositionModal,
  PositionStatusConfirmDialog,
} from './modal';

const PositionsPage = () => {
  const { showSnackbar: showSnack } = useSnackbar();

  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [submittingStatus, setSubmittingStatus] = useState(false);

  const user = useAppSelector((state) => state.auth.user);
  const canCreate = hasPermission(
    PERMISSIONS.POSITION_CREATE,
    user?.role,
    user?.permissions,
  );
  const canUpdate =
    hasPermission(
      PERMISSIONS.POSITION_UPDATE,
      user?.role,
      user?.permissions,
    ) ||
    hasPermission(
      PERMISSIONS.POSITION_SCHEDULE_MANAGE,
      user?.role,
      user?.permissions,
    );

  const fetchPositions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getPositions();
      const data = res?.data || [];
      setPositions(data);

      const active = data.filter((p) => p.status === 'active').length;
      setStats({
        total: data.length,
        active,
        inactive: data.length - active,
      });
    } catch (err) {
      setError(normalizeApiError(err).message || 'Failed to load positions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPositions();
  }, [fetchPositions]);

  const handleToggleStatusConfirm = async () => {
    if (!statusTarget) return;
    try {
      setSubmittingStatus(true);
      const newStatus =
        statusTarget.status === 'active' ? 'inactive' : 'active';
      await updatePositionStatus(statusTarget._id, newStatus);
      showSnack(
        `Position ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`,
        'success',
      );
      setStatusTarget(null);
      fetchPositions();
    } catch (err) {
      showSnack(
        normalizeApiError(err).message || 'Failed to update status',
        'error',
      );
    } finally {
      setSubmittingStatus(false);
    }
  };

  if (error) {
    return (
      <AppLayout>
        <ErrorState message={error} onRetry={fetchPositions} />
      </AppLayout>
    );
  }

  if (loading) {
    return (
      <AppLayout>
        <MainContentLoader />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        title="Position Master"
        description="Manage employee positions and designations across the hospital."
        actions={
          canCreate ? (
            <AppButton
              variant="primary"
              startIcon={<AddRounded />}
              onClick={() => setIsAddOpen(true)}
            >
              Add Position
            </AppButton>
          ) : null
        }
      />

      <PositionKpis stats={stats} />

      <PositionTable
        positions={positions}
        canCreate={canCreate}
        canUpdate={canUpdate}
        onAdd={() => setIsAddOpen(true)}
        onEdit={(pos) => setEditTarget(pos)}
        onToggleStatus={(pos) => setStatusTarget(pos)}
      />

      <CreatePositionModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSuccess={(msg) => {
          showSnack(msg, 'success');
          fetchPositions();
        }}
      />

      <EditPositionModal
        open={Boolean(editTarget)}
        position={editTarget}
        onClose={() => setEditTarget(null)}
        onSuccess={(msg) => {
          showSnack(msg, 'success');
          fetchPositions();
        }}
      />

      <PositionStatusConfirmDialog
        position={statusTarget}
        submitting={submittingStatus}
        onConfirm={handleToggleStatusConfirm}
        onCancel={() => !submittingStatus && setStatusTarget(null)}
      />
    </AppLayout>
  );
};

export default PositionsPage;
