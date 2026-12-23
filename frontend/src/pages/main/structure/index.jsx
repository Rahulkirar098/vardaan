import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Grid, Stack } from '@mui/material';
import {
  AddRounded,
  ArrowBackRounded,
  LayersRounded,
  MeetingRoomRounded,
  RefreshRounded,
} from '@mui/icons-material';

import { useAppSelector } from '../../../redux';
import {
  deactivateFloor,
  deactivateRoom,
  getFloor,
  getFloors,
  getMyHospital,
  getRooms,
  normalizeApiError,
} from '../../../services/api';
import { useSnackbar } from '../../../theme/useSnackbar';
import { useFocusRefetch } from '../../../utils';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import { FloorCard, RoomCard, StructureKpis } from './components';
import {
  DeactivateStructureDialog,
  FloorFormModal,
  RoomFormModal,
} from './modal';
import { structureStyles as sx } from './styles';
import {
  AppButton,
  AppSearchInput,
  AppSelect,
  AppText,
  EmptyState,
  ErrorState,
  GlassCard,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';

const STRUCTURE_STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const StructurePage = () => {
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const { floorId } = useParams();
  const isFloorView = Boolean(floorId);
  const { showSnackbar } = useSnackbar();

  const userHospitalId = user?.hospitalId || '';
  const [fetchedHospitalId, setFetchedHospitalId] = useState('');
  const hospitalIdRef = useRef(userHospitalId);
  const [floors, setFloors] = useState([]);
  const [selectedFloorDetails, setSelectedFloorDetails] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const hasLoadedRef = useRef(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingFloor, setEditingFloor] = useState(null);
  const [editingRoom, setEditingRoom] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [deactivating, setDeactivating] = useState(false);

  const canCreate = hasPermission(
    PERMISSIONS.STRUCTURE_CREATE,
    user?.role,
    user?.permissions,
  );

  const hospitalId = userHospitalId || fetchedHospitalId;

  const resolveHospitalId = useCallback(async () => {
    if (userHospitalId) {
      hospitalIdRef.current = userHospitalId;
      return userHospitalId;
    }
    if (hospitalIdRef.current) {
      return hospitalIdRef.current;
    }
    const hospitalRes = await getMyHospital();
    const resolvedId = hospitalRes?.data?._id || '';
    if (!resolvedId) {
      throw new Error('No hospital associated with this account.');
    }
    hospitalIdRef.current = resolvedId;
    setFetchedHospitalId(resolvedId);
    return resolvedId;
  }, [userHospitalId]);

  const setToastMessage = (msg) => {
    if (!msg) return;
    const severity =
      msg.includes('Cannot') || msg.includes('Unable') || msg.includes('Failed')
        ? 'error'
        : 'success';
    showSnackbar(msg, severity);
  };

  const fetchStructure = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setLoading(true);
      }
      setError('');
      const activeHospitalId = await resolveHospitalId();

      if (floorId) {
        const [floorRes, roomsRes] = await Promise.all([
          getFloor(activeHospitalId, floorId),
          getRooms(activeHospitalId, floorId),
        ]);
        setSelectedFloorDetails(floorRes?.data || null);
        setRooms(roomsRes?.data || []);
      } else {
        const res = await getFloors(activeHospitalId);
        setFloors(res?.data || []);
        setSelectedFloorDetails(null);
        setRooms([]);
      }
      hasLoadedRef.current = true;
    } catch (err) {
      setError(
        normalizeApiError(err).message ||
          (floorId
            ? 'Unable to load floor rooms.'
            : 'Unable to load hospital structure.'),
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [floorId, resolveHospitalId]);

  const refetchStructure = useCallback(() => {
    fetchStructure(false);
  }, [fetchStructure]);

  useFocusRefetch(refetchStructure);

  const stats = useMemo(() => {
    const totalFloors = floors.length;
    const totalRooms = floors.reduce((acc, f) => acc + (f.roomCount || 0), 0);
    return { totalFloors, totalRooms, activeRooms: totalRooms };
  }, [floors]);

  const filteredFloors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return floors.filter((f) => {
      const normalizedStatus = String(
        f.status || (f.isActive === false ? 'inactive' : 'active'),
      ).toLowerCase();
      const matchesStatus = !statusFilter || normalizedStatus === statusFilter;
      const matchesSearch =
        !q ||
        String(f.name || '').toLowerCase().includes(q) ||
        String(f.code || '').toLowerCase().includes(q) ||
        String(f.description || '').toLowerCase().includes(q) ||
        String(f.floorNumber ?? '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [floors, search, statusFilter]);

  const filteredRooms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rooms.filter((r) => {
      const normalizedStatus = String(
        r.status || (r.isActive === false ? 'inactive' : 'active'),
      ).toLowerCase();
      const matchesStatus = !statusFilter || normalizedStatus === statusFilter;
      const matchesSearch =
        !q ||
        String(r.name || '').toLowerCase().includes(q) ||
        String(r.code || '').toLowerCase().includes(q) ||
        String(r.description || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [rooms, search, statusFilter]);

  const hasStructureFilters = Boolean(search.trim() || statusFilter);
  const clearStructureFilters = () => {
    setSearch('');
    setStatusFilter('');
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;

    try {
      setDeactivating(true);
      const activeHospitalId = await resolveHospitalId();
      if (isFloorView) {
        await deactivateRoom(activeHospitalId, floorId, deactivateTarget._id);
        setToastMessage('Room deactivated successfully.');
      } else {
        await deactivateFloor(activeHospitalId, deactivateTarget._id);
        setToastMessage('Floor deactivated successfully.');
      }
      setDeactivateTarget(null);
      await fetchStructure(true);
    } catch (err) {
      setToastMessage(
        normalizeApiError(err).message ||
          (isFloorView
            ? 'Unable to deactivate room.'
            : 'Cannot deactivate this floor while it has active rooms.'),
      );
    } finally {
      setDeactivating(false);
    }
  };

  return (
    <>
      {isFloorView ? (
        <>
          <PageHeader
            breadcrumb={
              <AppButton
                variant="text"
                startIcon={<ArrowBackRounded />}
                onClick={() => {
                  clearStructureFilters();
                  navigate('/structure');
                }}
                sx={sx.backButton}
              >
                Back to Structure
              </AppButton>
            }
            title={selectedFloorDetails?.name || 'Floor Details'}
            description={
              selectedFloorDetails
                ? `Floor ${selectedFloorDetails.floorNumber}${selectedFloorDetails.code ? ` • Code: ${selectedFloorDetails.code}` : ''}`
                : 'Manage rooms and spaces'
            }
            actions={
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <AppButton
                  variant="outlined"
                  size="small"
                  startIcon={<RefreshRounded />}
                  onClick={() => fetchStructure(true)}
                  loading={refreshing}
                >
                  Refresh
                </AppButton>
                {canCreate && (
                  <AppButton
                    variant="primary"
                    startIcon={<AddRounded />}
                    onClick={() => {
                      setEditingRoom(null);
                      setFormOpen(true);
                    }}
                  >
                    Add Room
                  </AppButton>
                )}
              </Stack>
            }
          />

          {error && <ErrorState message={error} onRetry={fetchStructure} />}

          <Box>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', sm: 'center' }}
              spacing={1.5}
              sx={sx.sectionHeader}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <AppText variant="h6" sx={sx.sectionTitle}>
                  Rooms & Spaces
                </AppText>
                <AppText
                  variant="body2"
                  color="text.secondary"
                  sx={sx.sectionCount}
                >
                  {loading ? '…' : `${filteredRooms.length} of ${rooms.length}`}
                </AppText>
              </Stack>

              {rooms.length > 0 ? (
                <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
                  <AppSearchInput
                    size="small"
                    placeholder="Search rooms by name, code, description..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{ width: { xs: '100%', sm: 230 } }}
                  />
                  <AppSelect
                    size="small"
                    value={statusFilter}
                    options={STRUCTURE_STATUS_OPTIONS}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    sx={{ width: { xs: '100%', sm: 135 } }}
                  />
                  {hasStructureFilters ? (
                    <AppButton variant="outlined" size="small" onClick={clearStructureFilters}>
                      Clear
                    </AppButton>
                  ) : null}
                </Stack>
              ) : null}
            </Stack>

            {loading ? (
              <MainContentLoader />
            ) : filteredRooms.length === 0 ? (
              <GlassCard sx={sx.emptyCard}>
                <EmptyState
                  icon={MeetingRoomRounded}
                  title={hasStructureFilters ? 'No matching rooms' : 'No rooms added yet'}
                  description={
                    hasStructureFilters
                      ? 'No rooms match your search or status filter.'
                      : 'Add a room to this floor to start organizing the hospital.'
                  }
                  actionLabel={
                    hasStructureFilters
                      ? 'Clear Filters'
                      : canCreate
                        ? '+ Add Room'
                        : null
                  }
                  onAction={
                    hasStructureFilters
                      ? clearStructureFilters
                      : canCreate
                        ? () => {
                            setEditingRoom(null);
                            setFormOpen(true);
                          }
                        : null
                  }
                />
              </GlassCard>
            ) : (
              <Grid container spacing={2.5}>
                {filteredRooms.map((room) => (
                  <Grid xs={12} sm={6} md={4} key={room._id}>
                    <RoomCard
                      room={room}
                      onEdit={(targetRoom) => {
                        setEditingRoom(targetRoom);
                        setFormOpen(true);
                      }}
                      onDeactivate={(targetRoom) =>
                        setDeactivateTarget(targetRoom)
                      }
                    />
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>

          <RoomFormModal
            open={formOpen}
            onClose={() => setFormOpen(false)}
            hospitalId={hospitalId}
            floorId={floorId}
            editRoom={editingRoom}
            onSuccess={async (msg) => {
              setFormOpen(false);
              setToastMessage(msg);
              await fetchStructure();
            }}
          />
        </>
      ) : (
        <>
          <PageHeader
            title="Hospital Structure"
            description="Manage hospital floors and rooms"
            actions={
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <AppButton
                  variant="outlined"
                  size="small"
                  startIcon={<RefreshRounded />}
                  onClick={() => fetchStructure(true)}
                  loading={refreshing}
                >
                  Refresh
                </AppButton>
                {canCreate && (
                  <AppButton
                    variant="primary"
                    startIcon={<AddRounded />}
                    onClick={() => {
                      setEditingFloor(null);
                      setFormOpen(true);
                    }}
                  >
                    Add Floor
                  </AppButton>
                )}
              </Stack>
            }
          />

          {error && <ErrorState message={error} onRetry={fetchStructure} />}

          <StructureKpis stats={stats} />

          <Box>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', sm: 'center' }}
              spacing={1.5}
              sx={sx.sectionHeader}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <AppText variant="h6" sx={sx.sectionTitle}>
                  Hospital Floors
                </AppText>
                <AppText
                  variant="body2"
                  color="text.secondary"
                  sx={sx.sectionCount}
                >
                  {loading ? '…' : `${filteredFloors.length} of ${floors.length}`}
                </AppText>
              </Stack>

              {floors.length > 0 ? (
                <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
                  <AppSearchInput
                    size="small"
                    placeholder="Search floors by name, number, code..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    sx={{ width: { xs: '100%', sm: 240 } }}
                  />
                  <AppSelect
                    size="small"
                    value={statusFilter}
                    options={STRUCTURE_STATUS_OPTIONS}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    sx={{ width: { xs: '100%', sm: 135 } }}
                  />
                  {hasStructureFilters ? (
                    <AppButton variant="outlined" size="small" onClick={clearStructureFilters}>
                      Clear
                    </AppButton>
                  ) : null}
                </Stack>
              ) : null}
            </Stack>

            {loading ? (
              <MainContentLoader />
            ) : filteredFloors.length === 0 ? (
              <GlassCard sx={sx.emptyCard}>
                <EmptyState
                  icon={LayersRounded}
                  title={hasStructureFilters ? 'No matching floors' : 'No floors added yet'}
                  description={
                    hasStructureFilters
                      ? 'No floors match your search or status filter.'
                      : 'Create your first floor to start organizing the hospital.'
                  }
                  actionLabel={
                    hasStructureFilters
                      ? 'Clear Filters'
                      : canCreate
                        ? '+ Add Floor'
                        : null
                  }
                  onAction={
                    hasStructureFilters
                      ? clearStructureFilters
                      : canCreate
                        ? () => {
                            setEditingFloor(null);
                            setFormOpen(true);
                          }
                        : null
                  }
                />
              </GlassCard>
            ) : (
              <Grid container spacing={2.5}>
                {filteredFloors.map((floor) => (
                  <Grid xs={12} sm={6} md={4} key={floor._id}>
                    <FloorCard
                      floor={floor}
                      onEdit={(targetFloor) => {
                        setEditingFloor(targetFloor);
                        setFormOpen(true);
                      }}
                      onDeactivate={(targetFloor) =>
                        setDeactivateTarget(targetFloor)
                      }
                      onViewRooms={(id) => {
                        clearStructureFilters();
                        navigate(`/structure/${id}`);
                      }}
                    />
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>

          <FloorFormModal
            open={formOpen}
            onClose={() => setFormOpen(false)}
            hospitalId={hospitalId}
            editFloor={editingFloor}
            onSuccess={async (msg) => {
              setFormOpen(false);
              setToastMessage(msg);
              await fetchStructure();
            }}
          />
        </>
      )}

      <DeactivateStructureDialog
        kind={isFloorView ? 'room' : 'floor'}
        target={deactivateTarget}
        submitting={deactivating}
        onConfirm={handleConfirmDeactivate}
        onClose={() => setDeactivateTarget(null)}
      />
    </>
  );
};

export default StructurePage;
