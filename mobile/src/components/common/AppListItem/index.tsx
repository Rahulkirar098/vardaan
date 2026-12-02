import React from 'react';
import { Pressable, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppAvatar } from '../AppAvatar';
import { AppBadge } from '../AppBadge';
import { AppDivider } from '../AppDivider';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppListItemProps } from './types';

export function AppListItem({
  title,
  subtitle,
  leading,
  leftIcon,
  trailing,
  rightIcon,
  avatar,
  badge,
  showChevron = false,
  onPress,
  disabled = false,
  showDivider = false,
  accessibilityLabel,
  style,
  contentStyle,
  testID,
}: AppListItemProps) {
  const renderLeading = () => {
    if (leading) {
      return <View style={styles.leadingContainer}>{leading}</View>;
    }
    if (avatar) {
      return (
        <View style={styles.leadingContainer}>
          <AppAvatar size="medium" {...avatar} />
        </View>
      );
    }
    if (leftIcon) {
      return (
        <View style={styles.leadingContainer}>
          <View style={styles.iconBadge}>
            <AppIcon icon={leftIcon} size="md" color={colors.primary} />
          </View>
        </View>
      );
    }
    return null;
  };

  const hasTrailing = Boolean(badge || trailing || rightIcon || showChevron);

  const rowContent = (
    <>
      {renderLeading()}

      <View style={styles.textContainer}>
        <AppText
          variant="body"
          weight="semibold"
          color={disabled ? 'textDisabled' : 'textPrimary'}
          numberOfLines={1}
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText
            variant="bodySmall"
            color={disabled ? 'textDisabled' : 'textSecondary'}
            numberOfLines={2}
          >
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {hasTrailing ? (
        <View style={styles.trailingContainer}>
          {badge ? <AppBadge {...badge} /> : null}
          {trailing}
          {rightIcon ? (
            <AppIcon icon={rightIcon} size="md" color={colors.textSecondary} />
          ) : null}
          {showChevron ? (
            <AppIcon icon={ChevronRight} size="md" color={colors.textSecondary} />
          ) : null}
        </View>
      ) : null}
    </>
  );

  return (
    <View style={[styles.wrapper, style]}>
      {onPress ? (
        <Pressable
          accessibilityLabel={accessibilityLabel ?? title}
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={onPress}
          style={({ pressed }) => [
            styles.row,
            pressed && !disabled ? styles.pressed : undefined,
            disabled ? styles.disabled : undefined,
            contentStyle,
          ]}
          testID={testID}
        >
          {rowContent}
        </Pressable>
      ) : (
        <View
          accessibilityLabel={accessibilityLabel ?? title}
          style={[
            styles.row,
            disabled ? styles.disabled : undefined,
            contentStyle,
          ]}
          testID={testID}
        >
          {rowContent}
        </View>
      )}

      {showDivider ? <AppDivider spacing={0} /> : null}
    </View>
  );
}

export type { AppListItemProps } from './types';
export default AppListItem;
