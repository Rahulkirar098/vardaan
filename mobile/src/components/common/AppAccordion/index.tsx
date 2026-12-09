import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppDivider } from '../AppDivider';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppAccordionProps } from './types';

export function AppAccordion({
  title,
  subtitle,
  leftIcon,
  children,
  expanded,
  defaultExpanded = false,
  onToggle,
  disabled = false,
  accessibilityLabel,
  style,
  contentStyle,
  testID,
}: AppAccordionProps) {
  const isControlled = expanded !== undefined;
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isExpanded = isControlled ? expanded : internalExpanded;

  const rotation = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;

  useEffect(() => {
    const animation = Animated.timing(rotation, {
      toValue: isExpanded ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    });
    animation.start();
    return () => {
      animation.stop();
    };
  }, [isExpanded, rotation]);

  const handleToggle = () => {
    if (disabled) {
      return;
    }
    const nextExpanded = !isExpanded;
    if (!isControlled) {
      setInternalExpanded(nextExpanded);
    }
    onToggle?.(nextExpanded);
  };

  const chevronRotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <View style={[styles.container, style]} testID={testID}>
      <Pressable
        accessibilityLabel={accessibilityLabel ?? title}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded, disabled }}
        disabled={disabled}
        onPress={handleToggle}
        style={({ pressed }) => [
          styles.header,
          pressed && !disabled ? styles.headerPressed : undefined,
          disabled ? styles.headerDisabled : undefined,
        ]}
        testID={testID ? `${testID}-header` : undefined}
      >
        <View style={styles.headerLeft}>
          {leftIcon ? (
            <AppIcon
              icon={leftIcon}
              size="md"
              color={disabled ? colors.textDisabled : colors.primary}
            />
          ) : null}
          <View style={styles.titleBlock}>
            <AppText
              variant="body"
              weight="semibold"
              color={disabled ? 'textDisabled' : 'textPrimary'}
            >
              {title}
            </AppText>
            {subtitle ? (
              <AppText
                variant="caption"
                color={disabled ? 'textDisabled' : 'textSecondary'}
              >
                {subtitle}
              </AppText>
            ) : null}
          </View>
        </View>

        <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
          <AppIcon
            icon={ChevronDown}
            size="md"
            color={disabled ? colors.textDisabled : colors.textSecondary}
          />
        </Animated.View>
      </Pressable>

      {isExpanded ? (
        <View testID={testID ? `${testID}-content` : undefined}>
          <AppDivider spacing={0} />
          <View style={[styles.body, contentStyle]}>{children}</View>
        </View>
      ) : null}
    </View>
  );
}

export type { AppAccordionProps } from './types';
export default AppAccordion;
