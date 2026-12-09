import React from 'react';
import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import {
  AppBadge,
  AppIcon,
  AppText,
  type AppBadgeVariant,
} from '../../common';
import { colors } from '../../../theme';
import featureStyles from './styles';

export interface FeatureCardHeaderProps {
  icon: LucideIcon;
  title: string;
  badgeLabel?: string;
  badgeVariant?: AppBadgeVariant;
  badgeShowDot?: boolean;
  badgeTestID?: string;
  rightText?: string;
}

export function FeatureCardHeader({
  icon,
  title,
  badgeLabel,
  badgeVariant = 'neutral',
  badgeShowDot = false,
  badgeTestID,
  rightText,
}: FeatureCardHeaderProps) {
  return (
    <View style={featureStyles.cardHeaderRow}>
      <View style={featureStyles.cardTitleGroup}>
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

export default FeatureCardHeader;
