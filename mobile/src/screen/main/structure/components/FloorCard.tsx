import React from 'react';
import { View } from 'react-native';
import { ArrowRight, DoorOpen, Edit3, Power } from 'lucide-react-native';
import {
  AppBadge,
  AppButton,
  AppCard,
  AppIcon,
  AppText,
} from '../../../../components/common';
import type { FloorRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import styles from '../styles';

export interface FloorCardProps {
  floor: FloorRecord;
  canUpdate: boolean;
  canDelete: boolean;
  onViewRooms: (floor: FloorRecord) => void;
  onEdit: (floor: FloorRecord) => void;
  onDeactivate: (floor: FloorRecord) => void;
}

export function FloorCard({
  floor,
  canUpdate,
  canDelete,
  onViewRooms,
  onEdit,
  onDeactivate,
}: FloorCardProps) {
  const isActive = floor.status
    ? floor.status === 'active'
    : floor.isActive !== false;
  const roomCount = floor.roomCount || 0;

  return (
    <AppCard
      padding="md"
      style={styles.cardSurface}
      testID={`floor-card-${floor._id}`}
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <View style={styles.rowBetweenWrap}>
          <View style={styles.flexText}>
            <AppText
              numberOfLines={1}
              testID={`floor-name-${floor._id}`}
              variant="h3"
              weight="bold"
            >
              {floor.name}
            </AppText>
            <View style={styles.metaRow}>
              <AppText color="textSecondary" variant="caption">
                {`Floor ${floor.floorNumber}`}
              </AppText>
              {floor.code ? (
                <View style={styles.codeChip}>
                  <AppText
                    color="textSecondary"
                    variant="caption"
                    weight="semibold"
                  >
                    {floor.code}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>

          <AppBadge
            label={isActive ? 'Active' : 'Inactive'}
            variant={isActive ? 'success' : 'error'}
          />
        </View>

        {floor.description ? (
          <AppText color="textSecondary" numberOfLines={2} variant="bodySmall">
            {floor.description}
          </AppText>
        ) : null}

        <View style={styles.infoTile}>
          <View style={styles.infoTileLabelRow}>
            <AppIcon color={colors.textSecondary} icon={DoorOpen} size="sm" />
            <AppText color="textSecondary" variant="bodySmall">
              Rooms
            </AppText>
          </View>
          <AppText
            testID={`floor-room-count-${floor._id}`}
            variant="bodySmall"
            weight="semibold"
          >
            {`${roomCount} ${roomCount === 1 ? 'Room' : 'Rooms'}`}
          </AppText>
        </View>

        <View style={styles.actionRow}>
          {canUpdate ? (
            <AppButton
              leftIcon={
                <AppIcon color={colors.primary} icon={Edit3} size="xs" />
              }
              onPress={() => onEdit(floor)}
              size="small"
              testID={`floor-edit-button-${floor._id}`}
              title="Edit"
              variant="outline"
            />
          ) : null}

          {canDelete ? (
            <AppButton
              leftIcon={<AppIcon color={colors.error} icon={Power} size="xs" />}
              onPress={() => onDeactivate(floor)}
              size="small"
              testID={`floor-deactivate-button-${floor._id}`}
              title="Deactivate"
              variant="outline"
            />
          ) : null}

          <AppButton
            onPress={() => onViewRooms(floor)}
            rightIcon={
              <AppIcon color={colors.white} icon={ArrowRight} size="xs" />
            }
            size="small"
            testID={`floor-view-rooms-button-${floor._id}`}
            title="View Rooms"
            variant="secondary"
          />
        </View>
      </View>
    </AppCard>
  );
}
