import React from 'react';
import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import {
  AppBadge,
  AppIcon,
  AppText,
  type AppBadgeVariant,
} from '../../../../components/common';
import { colors } from '../../../../theme';
import styles from '../styles';

export interface OverviewCardHeaderProps {
  icon: LucideIcon;
  title: string;
  badgeLabel?: string;
  badgeVariant?: AppBadgeVariant;
  badgeShowDot?: boolean;
  badgeTestID?: string;
  rightText?: string;
}

export function OverviewCardHeader({
  icon,
  title,
  badgeLabel,
  badgeVariant = 'neutral',
  badgeShowDot = false,
  badgeTestID,
  rightText,
}: OverviewCardHeaderProps) {
  return (
    <View style={styles.cardHeaderRow}>
      <View style={styles.cardTitleGroup}>
        <AppIcon color={colors.primary} icon={icon} size="md" />
        <AppText color="primaryDark" variant="h3" weight="bold">
          {title}
        </AppText>
      </View>

      {badgeLabel ? (
        <AppBadge
          label={badgeLabel}
          showDot={badgeShowDot}
          testID={badgeTestID}
          variant={badgeVariant}
        />
      ) : rightText ? (
        <AppText color="textSecondary" variant="caption" weight="semibold">
          {rightText}
        </AppText>
      ) : null}
    </View>
  );
}

export default OverviewCardHeader;
