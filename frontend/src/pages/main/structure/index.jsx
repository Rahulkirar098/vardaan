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
  AppText,
  EmptyState,
  ErrorState,
  GlassCard,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';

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
                onClick={() => navigate('/structure')}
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
            <Stack direction="row" sx={sx.sectionHeader}>
              <AppText variant="h6" sx={sx.sectionTitle}>
                Rooms & Spaces
              </AppText>
              <AppText
                variant="body2"
                color="text.secondary"
                sx={sx.sectionCount}
              >
                {loading ? '…' : `${rooms.length} active`}
              </AppText>
            </Stack>

            {loading ? (
              <MainContentLoader />
            ) : rooms.length === 0 ? (
              <GlassCard sx={sx.emptyCard}>
                <EmptyState
                  icon={MeetingRoomRounded}
                  title="No rooms added yet"
                  description="Add a room to this floor to start organizing the hospital."
                  actionLabel={canCreate ? '+ Add Room' : null}
                  onAction={
                    canCreate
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
                {rooms.map((room) => (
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
            <Stack direction="row" sx={sx.sectionHeader}>
              <AppText variant="h6" sx={sx.sectionTitle}>
                Hospital Floors
              </AppText>
              <AppText
                variant="body2"
                color="text.secondary"
                sx={sx.sectionCount}
              >
                {loading ? '…' : `${floors.length} total`}
              </AppText>
            </Stack>

            {loading ? (
              <MainContentLoader />
            ) : floors.length === 0 ? (
              <GlassCard sx={sx.emptyCard}>
                <EmptyState
                  icon={LayersRounded}
                  title="No floors added yet"
                  description="Create your first floor to start organizing the hospital."
                  actionLabel={canCreate ? '+ Add Floor' : null}
                  onAction={
                    canCreate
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
                {floors.map((floor) => (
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
                      onViewRooms={(id) => navigate(`/structure/${id}`)}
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
