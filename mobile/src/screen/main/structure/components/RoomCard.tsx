import React from 'react';
import { View } from 'react-native';
import { Edit3, Power } from 'lucide-react-native';
import {
  AppBadge,
  AppButton,
  AppCard,
  AppIcon,
  AppText,
} from '../../../../components/common';
import type { RoomRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import styles from '../styles';

export interface RoomCardProps {
  room: RoomRecord;
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: (room: RoomRecord) => void;
  onDeactivate: (room: RoomRecord) => void;
}

export function RoomCard({
  room,
  canUpdate,
  canDelete,
  onEdit,
  onDeactivate,
}: RoomCardProps) {
  const isActive = room.status
    ? room.status === 'active'
    : room.isActive !== false;

  return (
    <AppCard
      padding="md"
      style={styles.cardSurface}
      testID={`room-card-${room._id}`}
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <View style={styles.rowBetweenWrap}>
          <View style={styles.flexText}>
            <AppText
              numberOfLines={1}
              testID={`room-name-${room._id}`}
              variant="h3"
              weight="bold"
            >
              {room.name}
            </AppText>
            {room.code ? (
              <AppText color="textSecondary" variant="caption">
                {`Code: ${room.code}`}
              </AppText>
            ) : null}
          </View>

          <AppBadge
            label={isActive ? 'Active' : 'Inactive'}
            variant={isActive ? 'success' : 'error'}
          />
        </View>

        <AppText color="textSecondary" numberOfLines={2} variant="bodySmall">
          {room.description || 'No description provided.'}
        </AppText>

        {canUpdate || canDelete ? (
          <View style={styles.actionRow}>
            {canUpdate ? (
              <AppButton
                leftIcon={
                  <AppIcon color={colors.primary} icon={Edit3} size="xs" />
                }
                onPress={() => onEdit(room)}
                size="small"
                testID={`room-edit-button-${room._id}`}
                title="Edit"
                variant="outline"
              />
            ) : null}

            {canDelete ? (
              <AppButton
                leftIcon={
                  <AppIcon color={colors.error} icon={Power} size="xs" />
                }
                onPress={() => onDeactivate(room)}
                size="small"
                testID={`room-deactivate-button-${room._id}`}
                title="Deactivate"
                variant="outline"
              />
            ) : null}
          </View>
        ) : null}
      </View>
    </AppCard>
  );
}
