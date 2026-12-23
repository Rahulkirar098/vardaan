import React from 'react';
import { Pressable, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import {
  AppAvatar,
  AppBadge,
  AppButton,
  AppCard,
  AppIcon,
  AppText,
  type AppBadgeVariant,
} from '../../../../components/common';
import { colors } from '../../../../theme';
import styles from '../styles';

export interface QueueListRow {
  id: string;
  avatarName?: string;
  primary: string;
  secondary?: string;
  tag?: string;
  status?: string;
}

export interface QueueListCardProps {
  title: string;
  subtitle?: string;
  count?: number;
  items: readonly QueueListRow[];
  emptyMessage?: string;
  actionLabel?: string;
  onAction?: () => void;
  testID?: string;
}

function getStatusVariant(status?: string): AppBadgeVariant {
  const s = String(status || '').toUpperCase();
  if (s === 'APPROVED' || s === 'PRESENT') return 'success';
  if (s === 'REJECTED' || s === 'CANCELLED' || s === 'ABSENT') return 'error';
  if (s === 'PENDING' || s === 'HALF_DAY') return 'warning';
  return 'neutral';
}

export function QueueListCard({
  title,
  subtitle,
  count,
  items,
  emptyMessage = 'Nothing requires attention right now.',
  actionLabel = 'View All',
  onAction,
  testID,
}: QueueListCardProps) {
  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID={testID}
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.welcomeTextGroup}>
            <View style={styles.queueBadgesRow}>
              <AppText color="primaryDark" variant="body" weight="bold">
                {title}
              </AppText>
              {typeof count === 'number' ? (
                <AppBadge
                  label={String(count)}
                  variant={count > 0 ? 'warning' : 'neutral'}
                />
              ) : null}
            </View>
            {subtitle ? (
              <AppText color="textSecondary" variant="caption">
                {subtitle}
              </AppText>
            ) : null}
          </View>

          {onAction ? (
            <AppButton
              onPress={onAction}
              rightIcon={
                <AppIcon color={colors.primary} icon={ArrowRight} size="xs" />
              }
              size="small"
              title={actionLabel}
              variant="text"
            />
          ) : null}
        </View>

        {items.length === 0 ? (
          <View style={styles.queueEmptyBox}>
            <AppText color="textSecondary" variant="bodySmall">
              {emptyMessage}
            </AppText>
          </View>
        ) : (
          <View style={styles.queueList}>
            {items.map(item => (
              <Pressable
                key={item.id}
                disabled={!onAction}
                onPress={onAction}
                style={styles.queueRow}
              >
                <View style={styles.queueRowLeft}>
                  {item.avatarName ? (
                    <AppAvatar name={item.avatarName} size="small" />
                  ) : null}
                  <View style={styles.welcomeTextGroup}>
                    <AppText
                      color="primaryDark"
                      numberOfLines={1}
                      variant="bodySmall"
                      weight="bold"
                    >
                      {item.primary}
                    </AppText>
                    {item.secondary ? (
                      <AppText
                        color="textSecondary"
                        numberOfLines={1}
                        variant="caption"
                      >
                        {item.secondary}
                      </AppText>
                    ) : null}
                  </View>
                </View>

                <View style={styles.queueBadgesRow}>
                  {item.tag ? (
                    <AppBadge label={item.tag} variant="info" />
                  ) : null}
                  {item.status ? (
                    <AppBadge
                      label={item.status}
                      variant={getStatusVariant(item.status)}
                    />
                  ) : null}
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </AppCard>
  );
}
