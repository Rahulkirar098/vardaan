import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Grid, Stack, Typography } from '@mui/material';
import {
  AddRounded,
  ArrowBackRounded,
  LayersRounded,
  MeetingRoomRounded,
} from '@mui/icons-material';
import {
  AppButton,
  MainContentLoader,
  PageHeader,
} from '../../../components/common';
import EmptyState from '../../../components/EmptyState';
import ErrorState from '../../../components/ErrorState';
import GlassCard from '../../../components/GlassCard';
import { useAppDispatch, useAppSelector } from '../../../redux';
import { setUnauthenticated } from '../../../redux/reducer/auth';
import {
  deactivateFloor,
  deactivateRoom,
  getFloor,
  getFloors,
  getMyHospital,
  getRooms,
  logout,
  normalizeApiError,
} from '../../../services/api';
import { clearAuthSession, getAuthToken } from '../../../services/storage';
import { useSnackbar } from '../../../theme/SnackbarProvider';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import AppLayout from '../../../wrapper/AppLayout';
import { FloorCard, RoomCard, StructureKpis } from './components';
import {
  DeactivateStructureDialog,
  FloorFormModal,
  RoomFormModal,
} from './modal';
import { structureStyles as sx } from './style';

const StructurePage = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { floorId } = useParams();
  const isFloorView = Boolean(floorId);
  const { showSnackbar } = useSnackbar();

  const [hospitalId, setHospitalId] = useState(user?.hospitalId || '');
  const hospitalIdRef = useRef(user?.hospitalId || '');
  const [floors, setFloors] = useState([]);
  const [selectedFloorDetails, setSelectedFloorDetails] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  useEffect(() => {
    if (user?.hospitalId) {
      hospitalIdRef.current = user.hospitalId;
      setHospitalId(user.hospitalId);
    }
  }, [user?.hospitalId]);

  const resolveHospitalId = useCallback(async () => {
    if (hospitalIdRef.current) {
      return hospitalIdRef.current;
    }
    const hospitalRes = await getMyHospital();
    const resolvedId = hospitalRes?.data?._id || '';
    if (!resolvedId) {
      throw new Error('No hospital associated with this account.');
    }
    hospitalIdRef.current = resolvedId;
    setHospitalId(resolvedId);
    return resolvedId;
  }, []);

  const setToastMessage = (msg) => {
    if (!msg) return;
    const severity =
      msg.includes('Cannot') || msg.includes('Unable') || msg.includes('Failed')
        ? 'error'
        : 'success';
    showSnackbar(msg, severity);
  };

  const fetchStructure = useCallback(async () => {
    try {
      setLoading(true);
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
    } catch (err) {
      setError(
        normalizeApiError(err).message ||
          (floorId
            ? 'Unable to load floor rooms.'
            : 'Unable to load hospital structure.'),
      );
    } finally {
      setLoading(false);
    }
  }, [floorId, resolveHospitalId]);

  useEffect(() => {
    fetchStructure();
  }, [fetchStructure]);

  const handleLogout = async () => {
    try {
      const token = getAuthToken();
      if (token) {
        await logout();
      }
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      clearAuthSession();
      dispatch(setUnauthenticated());
      navigate('/login');
    }
  };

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
      await fetchStructure();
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
    <AppLayout onLogout={handleLogout}>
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
              canCreate ? (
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
              ) : null
            }
          />

          {error && <ErrorState message={error} onRetry={fetchStructure} />}

          <Box>
            <Stack direction="row" sx={sx.sectionHeader}>
              <Typography variant="h6" sx={sx.sectionTitle}>
                Rooms & Spaces
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={sx.sectionCount}
              >
                {loading ? '…' : `${rooms.length} active`}
              </Typography>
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
              canCreate ? (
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
              ) : null
            }
          />

          {error && <ErrorState message={error} onRetry={fetchStructure} />}

          <StructureKpis stats={stats} />

          <Box>
            <Stack direction="row" sx={sx.sectionHeader}>
              <Typography variant="h6" sx={sx.sectionTitle}>
                Hospital Floors
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={sx.sectionCount}
              >
                {loading ? '…' : `${floors.length} total`}
              </Typography>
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
    </AppLayout>
  );
};

export default StructurePage;
