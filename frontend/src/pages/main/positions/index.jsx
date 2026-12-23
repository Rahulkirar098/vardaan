import { useCallback, useMemo, useRef, useState } from 'react';
import { Stack } from '@mui/material';
import { AddRounded, RefreshRounded } from '@mui/icons-material';
import {
  AppButton,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';
import { ErrorState } from '../../../components/common';
import { useAppSelector } from '../../../redux';
import {
  getPositions,
  normalizeApiError,
  updatePositionStatus,
} from '../../../services/api';
import { useSnackbar } from '../../../theme/useSnackbar';
import { useFocusRefetch } from '../../../utils';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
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
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [rosterFilter, setRosterFilter] = useState('');
  const hasLoadedRef = useRef(false);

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

  const fetchPositions = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else if (!hasLoadedRef.current) {
      setLoading(true);
    }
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
      hasLoadedRef.current = true;
    } catch (err) {
      setError(normalizeApiError(err).message || 'Failed to load positions.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const refetchPositions = useCallback(() => {
    fetchPositions(false);
  }, [fetchPositions]);

  useFocusRefetch(refetchPositions);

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
      fetchPositions(true);
    } catch (err) {
      showSnack(
        normalizeApiError(err).message || 'Failed to update status',
        'error',
      );
    } finally {
      setSubmittingStatus(false);
    }
  };

  const filteredPositions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return positions.filter((pos) => {
      const matchesSearch =
        !query || String(pos.name || '').toLowerCase().includes(query);
      const matchesStatus =
        !statusFilter || String(pos.status || '').toLowerCase() === statusFilter;
      const matchesRoster =
        !rosterFilter ||
        (rosterFilter === 'eligible' ? Boolean(pos.rosterEligible) : !pos.rosterEligible);
      return matchesSearch && matchesStatus && matchesRoster;
    });
  }, [positions, search, statusFilter, rosterFilter]);

  if (loading) {
    return <MainContentLoader />;
  }

  return (
    <>
      <PageHeader
        title="Position Master"
        description="Manage employee positions and designations across the hospital."
        actions={
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <AppButton
              variant="outlined"
              size="small"
              startIcon={<RefreshRounded />}
              onClick={() => fetchPositions(true)}
              loading={refreshing}
            >
              Refresh
            </AppButton>
            {canCreate && (
              <AppButton
                variant="primary"
                startIcon={<AddRounded />}
                onClick={() => setIsAddOpen(true)}
              >
                Add Position
              </AppButton>
            )}
          </Stack>
        }
      />

      {error ? (
        <ErrorState message={error} onRetry={fetchPositions} />
      ) : (
        <>
          <PositionKpis stats={stats} />

          <PositionTable
            positions={filteredPositions}
            totalCount={positions.length}
            search={search}
            statusFilter={statusFilter}
            rosterFilter={rosterFilter}
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
            onRosterFilterChange={setRosterFilter}
            onClearFilters={() => {
              setSearch('');
              setStatusFilter('');
              setRosterFilter('');
            }}
            canCreate={canCreate}
            canUpdate={canUpdate}
            onAdd={() => setIsAddOpen(true)}
            onEdit={(pos) => setEditTarget(pos)}
            onToggleStatus={(pos) => setStatusTarget(pos)}
          />
        </>
      )}

      <CreatePositionModal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSuccess={(msg) => {
          showSnack(msg, 'success');
          fetchPositions(true);
        }}
      />

      <EditPositionModal
        open={Boolean(editTarget)}
        position={editTarget}
        onClose={() => setEditTarget(null)}
        onSuccess={(msg) => {
          showSnack(msg, 'success');
          fetchPositions(true);
        }}
      />

      <PositionStatusConfirmDialog
        position={statusTarget}
        submitting={submittingStatus}
        onConfirm={handleToggleStatusConfirm}
        onCancel={() => !submittingStatus && setStatusTarget(null)}
      />
    </>
  );
};

export default PositionsPage;
