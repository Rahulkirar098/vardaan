import React from 'react';
import { Pressable, View } from 'react-native';
import { X } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { resolveChipVisuals, styles } from './styles';
import type { AppChipProps } from './types';

const REMOVE_HIT_SLOP = { top: 6, bottom: 6, left: 6, right: 6 };

export function AppChip({
  label,
  variant = 'soft',
  color = 'neutral',
  leadingIcon,
  selected = false,
  removable,
  disabled = false,
  onPress,
  onRemove,
  accessibilityLabel,
  style,
  testID,
}: AppChipProps) {
  const showRemove = removable ?? Boolean(onRemove);
  const visuals = resolveChipVisuals(variant, color, selected, disabled);
  const resolvedTextColor = colors[visuals.textToken];

  const chipBody = (
    <>
      {leadingIcon ? (
        <AppIcon icon={leadingIcon} size="xs" color={resolvedTextColor} />
      ) : null}

      <AppText
        variant="caption"
        weight={selected ? 'semibold' : 'medium'}
        color={visuals.textToken}
        numberOfLines={1}
      >
        {label}
      </AppText>

      {showRemove ? (
        <Pressable
          accessibilityLabel={`Remove ${label}`}
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          disabled={disabled}
          hitSlop={REMOVE_HIT_SLOP}
          onPress={disabled ? undefined : onRemove}
          style={styles.removeButton}
          testID={testID ? `${testID}-remove` : undefined}
        >
          <AppIcon icon={X} size="xs" color={resolvedTextColor} />
        </Pressable>
      ) : null}
    </>
  );

  const containerStyle = [
    styles.container,
    {
      backgroundColor: visuals.backgroundColor,
      borderColor: visuals.borderColor,
    },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityRole="button"
        accessibilityState={{ selected, disabled }}
        disabled={disabled}
        onPress={disabled ? undefined : onPress}
        style={({ pressed }) => [
          ...containerStyle,
          pressed && !disabled ? styles.pressed : undefined,
        ]}
        testID={testID}
      >
        {chipBody}
      </Pressable>
    );
  }

  return (
    <View
      accessibilityLabel={accessibilityLabel ?? label}
      style={containerStyle}
      testID={testID}
    >
      {chipBody}
    </View>
  );
}

export type { AppChipColor, AppChipProps, AppChipVariant } from './types';
export default AppChip;
