import React from 'react';
import { View } from 'react-native';
import type { ColorValue } from 'react-native';
import { colors, type ColorToken } from '../../../theme';
import { AppCard } from '../AppCard';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles, TREND_META } from './styles';
import type { AppStatCardProps } from './types';

function resolveColorValue(color?: ColorToken | ColorValue): ColorValue {
  if (color === undefined) {
    return colors.primary;
  }
  if (typeof color === 'string' && color in colors) {
    return colors[color as ColorToken];
  }
  return color;
}

export function AppStatCard({
  label,
  value,
  subtitle,
  icon,
  trend,
  trendDirection = 'neutral',
  accentColor,
  variant = 'regular',
  onPress,
  disabled = false,
  accessibilityLabel,
  style,
  testID,
}: AppStatCardProps) {
  const resolvedAccent = resolveColorValue(accentColor);
  const trendMeta = TREND_META[trendDirection];
  const isCompact = variant === 'compact';

  return (
    <AppCard
      accessibilityLabel={accessibilityLabel ?? `${label}: ${value}`}
      disabled={disabled}
      onPress={onPress}
      padding={isCompact ? 'md' : 'lg'}
      style={[styles.card, { borderLeftColor: resolvedAccent }, style]}
      testID={testID}
      variant="elevated"
    >
      <View style={styles.topRow}>
        <AppText
          variant={isCompact ? 'caption' : 'bodySmall'}
          weight="medium"
          color="textSecondary"
          numberOfLines={2}
          style={styles.label}
        >
          {label}
        </AppText>

        {icon ? (
          <View style={styles.iconContainer}>
            <AppIcon icon={icon} size="sm" color={resolvedAccent} />
          </View>
        ) : null}
      </View>

      <View
        style={[
          styles.valueRow,
          isCompact ? styles.compactValueRow : undefined,
        ]}
      >
        <AppText
          variant={isCompact ? 'h3' : 'h2'}
          weight="bold"
          color="textPrimary"
          numberOfLines={1}
        >
          {String(value)}
        </AppText>

        {trend !== undefined ? (
          <View
            style={[styles.trendPill, { backgroundColor: trendMeta.background }]}
            testID={testID ? `${testID}-trend` : undefined}
          >
            <AppIcon
              icon={trendMeta.icon}
              size="xs"
              color={colors[trendMeta.colorToken]}
            />
            <AppText
              variant="caption"
              weight="semibold"
              color={trendMeta.colorToken}
            >
              {String(trend)}
            </AppText>
          </View>
        ) : null}
      </View>

      {subtitle ? (
        <AppText
          variant="caption"
          color="textSecondary"
          style={styles.subtitle}
        >
          {subtitle}
        </AppText>
      ) : null}
    </AppCard>
  );
}

export type {
  AppStatCardProps,
  AppStatCardVariant,
  AppStatTrendDirection,
} from './types';
export default AppStatCard;
