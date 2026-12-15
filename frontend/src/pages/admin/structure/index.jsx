import { useCallback, useEffect, useMemo, useState } from 'react';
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
import auth from '../../../services/auth.service';
import structureService from '../../../services/structure.service';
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
  const { floorId } = useParams();
  const isFloorView = Boolean(floorId);
  const { showSnackbar } = useSnackbar();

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

  const canCreate = hasPermission(PERMISSIONS.STRUCTURE_CREATE);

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

      if (floorId) {
        const [floorRes, roomsRes] = await Promise.all([
          structureService.getFloor(floorId),
          structureService.getRooms(floorId),
        ]);
        setSelectedFloorDetails(floorRes?.data?.data || null);
        setRooms(roomsRes?.data?.data || []);
      } else {
        const res = await structureService.getFloors();
        setFloors(res?.data?.data || []);
        setSelectedFloorDetails(null);
        setRooms([]);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          (floorId
            ? 'Unable to load floor rooms.'
            : 'Unable to load hospital structure.'),
      );
    } finally {
      setLoading(false);
    }
  }, [floorId]);

  useEffect(() => {
    fetchStructure();
  }, [fetchStructure]);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await auth.logout();
      }
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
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
      if (isFloorView) {
        await structureService.deactivateRoom(floorId, deactivateTarget._id);
        setToastMessage('Room deactivated successfully.');
      } else {
        await structureService.deactivateFloor(deactivateTarget._id);
        setToastMessage('Floor deactivated successfully.');
      }
      setDeactivateTarget(null);
      await fetchStructure();
    } catch (err) {
      setToastMessage(
        err?.response?.data?.message ||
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
