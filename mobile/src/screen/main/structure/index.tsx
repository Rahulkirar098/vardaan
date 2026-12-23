import React from 'react';
import { RefreshControl, View } from 'react-native';
import { ArrowLeft, DoorOpen, Layers, Plus, RotateCcw } from 'lucide-react-native';
import {
  AppAlert,
  AppButton,
  AppCard,
  AppContainer,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppSearchInput,
  AppSelect,
  AppSkeleton,
  AppText,
} from '../../../components/common';

const STRUCTURE_STATUS_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];
import { useAppSelector } from '../../../redux';
import {
  getFloor,
  getFloors,
  getMyHospital,
  getRooms,
  normalizeApiError,
  type FloorRecord,
  type RoomRecord,
} from '../../../services/api';
import { colors } from '../../../theme';
import { hasPermission, PERMISSIONS, useFocusRefetch } from '../../../utils';
import { FloorCard, RoomCard, StructureKpis } from './components';
import {
  FloorFormModal,
  RoomFormModal,
  StructureDeactivateConfirmModal,
} from './modal';
import styles from './styles';

interface ActionFeedback {
  type: 'success' | 'error';
  message: string;
}

export default function StructureScreen() {
  const user = useAppSelector(state => state.auth.user);

  const canCreate = hasPermission(
    PERMISSIONS.STRUCTURE_CREATE,
    user?.role,
    user?.permissions,
  );
  const canUpdate = hasPermission(
    PERMISSIONS.STRUCTURE_UPDATE,
    user?.role,
    user?.permissions,
  );
  const canDelete = hasPermission(
    PERMISSIONS.STRUCTURE_DELETE,
    user?.role,
    user?.permissions,
  );

  const [hospitalId, setHospitalId] = React.useState<string>(
    user?.hospitalId || '',
  );
  const [selectedFloorId, setSelectedFloorId] = React.useState<string | null>(
    null,
  );
  const [selectedFloorDetails, setSelectedFloorDetails] =
    React.useState<FloorRecord | null>(null);
  const [floors, setFloors] = React.useState<FloorRecord[]>([]);
  const [rooms, setRooms] = React.useState<RoomRecord[]>([]);
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('');

  const [isLoading, setIsLoading] = React.useState(true);
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [actionFeedback, setActionFeedback] =
    React.useState<ActionFeedback | null>(null);

  const [floorModalOpen, setFloorModalOpen] = React.useState(false);
  const [editingFloor, setEditingFloor] = React.useState<FloorRecord | null>(
    null,
  );
  const [roomModalOpen, setRoomModalOpen] = React.useState(false);
  const [editingRoom, setEditingRoom] = React.useState<RoomRecord | null>(null);
  const [deactivateTarget, setDeactivateTarget] = React.useState<
    FloorRecord | RoomRecord | null
  >(null);

  const hasLoadedRef = React.useRef(false);
  const hospitalIdRef = React.useRef(user?.hospitalId || '');

  React.useEffect(() => {
    if (user?.hospitalId) {
      hospitalIdRef.current = user.hospitalId;
      setHospitalId(user.hospitalId);
    }
  }, [user?.hospitalId]);

  const resolveHospitalId = React.useCallback(async () => {
    if (hospitalIdRef.current) {
      return hospitalIdRef.current;
    }
    const hospitalRes = await getMyHospital();
    const resolvedId = hospitalRes.data?._id || '';
    if (!resolvedId) {
      throw new Error('No hospital associated with this account.');
    }
    hospitalIdRef.current = resolvedId;
    setHospitalId(resolvedId);
    return resolvedId;
  }, []);

  const fetchStructure = React.useCallback(
    async (refresh = false, floorOverride?: string | null) => {
      const activeFloorId =
        floorOverride !== undefined ? floorOverride : selectedFloorId;

      if (refresh) {
        setIsRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setIsLoading(true);
      }

      try {
        setLoadError(null);
        const activeHospitalId = await resolveHospitalId();

        if (activeFloorId) {
          const [floorRes, roomsRes] = await Promise.all([
            getFloor(activeHospitalId, activeFloorId),
            getRooms(activeHospitalId, activeFloorId),
          ]);
          setSelectedFloorDetails(floorRes.data || null);
          setRooms(Array.isArray(roomsRes.data) ? roomsRes.data : []);
        } else {
          const floorsRes = await getFloors(activeHospitalId);
          setFloors(Array.isArray(floorsRes.data) ? floorsRes.data : []);
          setSelectedFloorDetails(null);
          setRooms([]);
        }
        hasLoadedRef.current = true;
      } catch (error) {
        const normalized = normalizeApiError(error);
        setLoadError(
          normalized.message ||
            (activeFloorId
              ? 'Unable to load floor rooms.'
              : 'Unable to load hospital structure.'),
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [resolveHospitalId, selectedFloorId],
  );

  const refetchStructure = React.useCallback(() => {
    fetchStructure(false);
  }, [fetchStructure]);

  useFocusRefetch(refetchStructure);

  const stats = React.useMemo(() => {
    const totalFloors = floors.length;
    const totalRooms = floors.reduce((acc, f) => acc + (f.roomCount || 0), 0);
    return { totalFloors, totalRooms, activeRooms: totalRooms };
  }, [floors]);

  const filteredFloors = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return floors.filter(f => {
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

  const filteredRooms = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return rooms.filter(r => {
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

  const handleOpenFloorRooms = (floor: FloorRecord) => {
    hasLoadedRef.current = false;
    setActionFeedback(null);
    clearStructureFilters();
    setSelectedFloorDetails(floor);
    setSelectedFloorId(floor._id);
    fetchStructure(false, floor._id);
  };

  const handleBackToStructure = () => {
    hasLoadedRef.current = false;
    setActionFeedback(null);
    clearStructureFilters();
    setSelectedFloorId(null);
    setSelectedFloorDetails(null);
    setRooms([]);
    fetchStructure(false, null);
  };

  const handleActionSuccess = (message: string) => {
    setActionFeedback({ type: 'success', message });
    fetchStructure(true);
  };

  const isFloorView = Boolean(selectedFloorId);

  if (isLoading && !hasLoadedRef.current && !loadError) {
    return (
      <AppContainer
        backgroundColor="background"
        contentContainerStyle={styles.scrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        scrollable
        showsVerticalScrollIndicator={false}
        testID="structure-screen"
      >
        <View style={styles.content} testID="structure-loading">
          <View style={styles.skeletonRow}>
            <AppSkeleton borderRadius="lg" height={88} />
            <AppSkeleton borderRadius="lg" height={112} />
            <AppSkeleton borderRadius="lg" height={220} />
          </View>
        </View>
      </AppContainer>
    );
  }

  return (
    <>
      <AppContainer
        backgroundColor="background"
        contentContainerStyle={styles.scrollContent}
        edges={['left', 'right', 'bottom']}
        paddingHorizontal="lg"
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={() => fetchStructure(true)}
            refreshing={isRefreshing}
            tintColor={colors.primary}
          />
        }
        scrollable
        showsVerticalScrollIndicator={false}
        testID="structure-screen"
      >
        <View style={styles.content}>
          {isFloorView ? (
            <AppCard
              padding="lg"
              style={styles.cardSurface}
              testID="structure-rooms-header-card"
              variant="outlined"
            >
              <View style={styles.sectionBody}>
                <View style={styles.rowBetweenWrap}>
                  <AppButton
                    leftIcon={
                      <AppIcon
                        color={colors.primary}
                        icon={ArrowLeft}
                        size="xs"
                      />
                    }
                    onPress={handleBackToStructure}
                    size="small"
                    testID="structure-back-button"
                    title="Back to Structure"
                    variant="outline"
                  />

                  {canCreate ? (
                    <AppButton
                      leftIcon={
                        <AppIcon color={colors.white} icon={Plus} size="xs" />
                      }
                      onPress={() => {
                        setEditingRoom(null);
                        setRoomModalOpen(true);
                      }}
                      size="small"
                      testID="structure-add-room-button"
                      title="Add Room"
                      variant="primary"
                    />
                  ) : null}
                </View>

                <View style={styles.flexText}>
                  <AppText
                    color="textPrimary"
                    testID="structure-floor-title"
                    variant="h2"
                    weight="bold"
                  >
                    {selectedFloorDetails?.name || 'Floor Details'}
                  </AppText>
                  <AppText color="textSecondary" variant="bodySmall">
                    {selectedFloorDetails
                      ? `Floor ${selectedFloorDetails.floorNumber}${selectedFloorDetails.code ? ` • Code: ${selectedFloorDetails.code}` : ''}`
                      : 'Manage rooms and spaces'}
                  </AppText>
                </View>
              </View>
            </AppCard>
          ) : (
            <AppCard
              padding="lg"
              style={styles.cardSurface}
              testID="structure-header-card"
              variant="outlined"
            >
              <View style={styles.rowBetweenWrap}>
                <View style={styles.flexText}>
                  <AppText color="textPrimary" variant="h2" weight="bold">
                    Hospital Structure
                  </AppText>
                  <AppText color="textSecondary" variant="bodySmall">
                    Manage hospital floors, wings, wards, and generic room
                    spaces.
                  </AppText>
                </View>

                {canCreate ? (
                  <AppButton
                    leftIcon={
                      <AppIcon color={colors.white} icon={Plus} size="xs" />
                    }
                    onPress={() => {
                      setEditingFloor(null);
                      setFloorModalOpen(true);
                    }}
                    size="small"
                    testID="structure-add-floor-button"
                    title="Add Floor"
                    variant="primary"
                  />
                ) : null}
              </View>
            </AppCard>
          )}

          {actionFeedback ? (
            <AppAlert
              message={actionFeedback.message}
              onDismiss={() => setActionFeedback(null)}
              testID="structure-feedback-alert"
              variant={actionFeedback.type}
            />
          ) : null}

          {loadError ? (
            <AppCard
              padding="lg"
              style={styles.cardSurface}
              variant="outlined"
            >
              <AppErrorState
                message={loadError}
                onRetry={() => fetchStructure(false)}
                retryLabel="Retry"
                testID="structure-error-state"
                title={
                  isFloorView
                    ? 'Unable to load floor rooms'
                    : 'Unable to load hospital structure'
                }
              />
            </AppCard>
          ) : isFloorView ? (
            <View style={styles.sectionBody}>
              <View style={styles.rowBetweenWrap}>
                <AppText color="textPrimary" variant="h3" weight="bold">
                  Rooms & Spaces
                </AppText>
                <AppText color="textSecondary" variant="bodySmall">
                  {`${filteredRooms.length} of ${rooms.length}`}
                </AppText>
              </View>

              {rooms.length > 0 ? (
                <AppCard padding="lg" style={styles.cardSurface} variant="outlined">
                  <View style={styles.sectionBody}>
                    <AppSearchInput
                      debounceMs={200}
                      onChangeText={setSearch}
                      onClear={() => setSearch('')}
                      placeholder="Search rooms by name, code, description..."
                      testID="structure-rooms-search-input"
                      value={search}
                    />
                    <View style={styles.rowBetweenWrap}>
                      <View style={styles.flexText}>
                        <AppSelect
                          onChange={val => setStatusFilter(val ?? '')}
                          options={STRUCTURE_STATUS_OPTIONS}
                          placeholder="All Statuses"
                          testID="structure-rooms-status-filter"
                          value={statusFilter}
                        />
                      </View>
                      {hasStructureFilters ? (
                        <AppButton
                          leftIcon={
                            <AppIcon color={colors.primary} icon={RotateCcw} size="sm" />
                          }
                          onPress={clearStructureFilters}
                          size="small"
                          testID="structure-rooms-clear-filters"
                          title="Clear"
                          variant="outline"
                        />
                      ) : null}
                    </View>
                  </View>
                </AppCard>
              ) : null}

              {filteredRooms.length === 0 ? (
                <AppCard
                  padding="lg"
                  style={styles.cardSurface}
                  variant="outlined"
                >
                  <AppEmptyState
                    actionLabel={
                      hasStructureFilters
                        ? 'Clear Filters'
                        : canCreate
                          ? 'Add Room'
                          : undefined
                    }
                    description={
                      hasStructureFilters
                        ? 'No rooms match your search or status filter.'
                        : 'Start by adding rooms or spaces (e.g. NICU, ICU, Emergency, Room 101) to this floor.'
                    }
                    icon={
                      <AppIcon
                        color={colors.primary}
                        icon={DoorOpen}
                        size="xl"
                      />
                    }
                    onAction={
                      hasStructureFilters
                        ? clearStructureFilters
                        : canCreate
                          ? () => {
                              setEditingRoom(null);
                              setRoomModalOpen(true);
                            }
                          : undefined
                    }
                    testID="structure-rooms-empty-state"
                    title={
                      hasStructureFilters
                        ? 'No matching rooms found'
                        : 'No rooms found on this floor'
                    }
                  />
                </AppCard>
              ) : (
                <View style={styles.listStack}>
                  {filteredRooms.map(room => (
                    <RoomCard
                      key={room._id}
                      canDelete={canDelete}
                      canUpdate={canUpdate}
                      onDeactivate={target => setDeactivateTarget(target)}
                      onEdit={target => {
                        setEditingRoom(target);
                        setRoomModalOpen(true);
                      }}
                      room={room}
                    />
                  ))}
                </View>
              )}
            </View>
          ) : (
            <>
              <StructureKpis
                activeRooms={stats.activeRooms}
                totalFloors={stats.totalFloors}
                totalRooms={stats.totalRooms}
              />

              <View style={styles.sectionBody}>
                <View style={styles.rowBetweenWrap}>
                  <AppText color="textPrimary" variant="h3" weight="bold">
                    Hospital Floors
                  </AppText>
                  <AppText color="textSecondary" variant="bodySmall">
                    {`${filteredFloors.length} of ${floors.length} floors`}
                  </AppText>
                </View>

                {floors.length > 0 ? (
                  <AppCard padding="lg" style={styles.cardSurface} variant="outlined">
                    <View style={styles.sectionBody}>
                      <AppSearchInput
                        debounceMs={200}
                        onChangeText={setSearch}
                        onClear={() => setSearch('')}
                        placeholder="Search floors by name, number, code..."
                        testID="structure-floors-search-input"
                        value={search}
                      />
                      <View style={styles.rowBetweenWrap}>
                        <View style={styles.flexText}>
                          <AppSelect
                            onChange={val => setStatusFilter(val ?? '')}
                            options={STRUCTURE_STATUS_OPTIONS}
                            placeholder="All Statuses"
                            testID="structure-floors-status-filter"
                            value={statusFilter}
                          />
                        </View>
                        {hasStructureFilters ? (
                          <AppButton
                            leftIcon={
                              <AppIcon color={colors.primary} icon={RotateCcw} size="sm" />
                            }
                            onPress={clearStructureFilters}
                            size="small"
                            testID="structure-floors-clear-filters"
                            title="Clear"
                            variant="outline"
                          />
                        ) : null}
                      </View>
                    </View>
                  </AppCard>
                ) : null}

                {filteredFloors.length === 0 ? (
                  <AppCard
                    padding="lg"
                    style={styles.cardSurface}
                    variant="outlined"
                  >
                    <AppEmptyState
                      actionLabel={
                        hasStructureFilters
                          ? 'Clear Filters'
                          : canCreate
                            ? 'Add Floor'
                            : undefined
                      }
                      description={
                        hasStructureFilters
                          ? 'No floors match your search or status filter.'
                          : 'Start organizing your hospital spaces by adding your first floor level.'
                      }
                      icon={
                        <AppIcon
                          color={colors.primary}
                          icon={Layers}
                          size="xl"
                        />
                      }
                      onAction={
                        hasStructureFilters
                          ? clearStructureFilters
                          : canCreate
                            ? () => {
                                setEditingFloor(null);
                                setFloorModalOpen(true);
                              }
                            : undefined
                      }
                      testID="structure-floors-empty-state"
                      title={
                        hasStructureFilters
                          ? 'No matching floors found'
                          : 'No floors configured yet'
                      }
                    />
                  </AppCard>
                ) : (
                  <View style={styles.listStack}>
                    {filteredFloors.map(floor => (
                      <FloorCard
                        key={floor._id}
                        canDelete={canDelete}
                        canUpdate={canUpdate}
                        floor={floor}
                        onDeactivate={target => setDeactivateTarget(target)}
                        onEdit={target => {
                          setEditingFloor(target);
                          setFloorModalOpen(true);
                        }}
                        onViewRooms={handleOpenFloorRooms}
                      />
                    ))}
                  </View>
                )}
              </View>
            </>
          )}
        </View>
      </AppContainer>

      <FloorFormModal
        editFloor={editingFloor}
        hospitalId={hospitalId}
        onClose={() => {
          setFloorModalOpen(false);
          setEditingFloor(null);
        }}
        onSuccess={handleActionSuccess}
        visible={floorModalOpen}
      />

      {selectedFloorId ? (
        <RoomFormModal
          editRoom={editingRoom}
          floorId={selectedFloorId}
          hospitalId={hospitalId}
          onClose={() => {
            setRoomModalOpen(false);
            setEditingRoom(null);
          }}
          onSuccess={handleActionSuccess}
          visible={roomModalOpen}
        />
      ) : null}

      <StructureDeactivateConfirmModal
        floorId={selectedFloorId || undefined}
        hospitalId={hospitalId}
        kind={isFloorView ? 'room' : 'floor'}
        onClose={() => setDeactivateTarget(null)}
        onSuccess={handleActionSuccess}
        target={deactivateTarget}
        visible={Boolean(deactivateTarget)}
      />
    </>
  );
}
