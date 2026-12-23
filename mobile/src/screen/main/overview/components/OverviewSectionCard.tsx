import React from 'react';
import { View } from 'react-native';
import { ArrowRight, type LucideIcon } from 'lucide-react-native';
import {
  AppButton,
  AppCard,
  AppIcon,
  AppText,
} from '../../../../components/common';
import { FeatureCardHeader } from '../../../../components/features';
import { colors } from '../../../../theme';
import styles from '../styles';

export interface OverviewSectionCardProps {
  title: string;
  subtitle?: string;
  value: number | string;
  valueLabel?: string;
  icon: LucideIcon;
  actionLabel: string;
  onAction: () => void;
  testID?: string;
}

export function OverviewSectionCard({
  title,
  subtitle,
  value,
  valueLabel,
  icon,
  actionLabel,
  onAction,
  testID,
}: OverviewSectionCardProps) {
  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID={testID}
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <FeatureCardHeader icon={icon} title={title} />

        {subtitle ? (
          <AppText color="textSecondary" variant="bodySmall">
            {subtitle}
          </AppText>
        ) : null}

        <View>
          <AppText color="primaryDark" variant="h1" weight="bold">
            {String(value)}
          </AppText>
          {valueLabel ? (
            <AppText color="textSecondary" variant="caption" weight="medium">
              {valueLabel}
            </AppText>
          ) : null}
        </View>

        <View style={styles.actionContainer}>
          <AppButton
            onPress={onAction}
            rightIcon={
              <AppIcon color={colors.primary} icon={ArrowRight} size="sm" />
            }
            size="small"
            testID={testID ? `${testID}-action` : undefined}
            title={actionLabel}
            variant="secondary"
          />
        </View>
      </View>
    </AppCard>
  );
}

export default OverviewSectionCard;
