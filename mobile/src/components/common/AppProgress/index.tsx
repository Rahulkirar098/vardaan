import React from 'react';
import { Animated, View, type ColorValue, type LayoutChangeEvent } from 'react-native';
import { colors, type ColorToken } from '../../../theme';
import { clamp } from '../../../utils/scale';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppProgressProps } from './types';

const resolveColor = (
  value: ColorToken | ColorValue | undefined,
  fallback: ColorValue,
): ColorValue => {
  if (value === undefined) return fallback;
  if (typeof value === 'string' && value in colors) {
    return colors[value as ColorToken];
  }
  return value;
};

export function AppProgress({
  value = 0,
  indeterminate = false,
  label,
  showPercentage = false,
  height = 8,
  color,
  trackColor,
  style,
  testID,
  accessibilityLabel,
  ...accessibilityProps
}: AppProgressProps) {
  const clampedValue = Number.isFinite(value) ? clamp(value, 0, 100) : 0;
  const roundedPercent = Math.round(clampedValue);
  const resolvedFillColor = resolveColor(color, colors.primary);
  const resolvedTrackColor = resolveColor(trackColor, colors.border);

  const [trackWidth, setTrackWidth] = React.useState(200);
  const translateX = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!indeterminate) return;

    const barWidth = trackWidth * 0.4;
    translateX.setValue(-barWidth);

    const loopAnimation = Animated.loop(
      Animated.timing(translateX, {
        toValue: trackWidth,
        duration: 1100,
        useNativeDriver: true,
      }),
    );
    loopAnimation.start();

    return () => {
      loopAnimation.stop();
    };
  }, [indeterminate, trackWidth, translateX]);

  const handleTrackLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth > 0) {
      setTrackWidth(nextWidth);
    }
  };

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? label ?? 'Progress'}
      accessibilityValue={
        indeterminate ? undefined : { min: 0, max: 100, now: roundedPercent }
      }
      style={[styles.wrapper, style]}
      testID={testID}
      {...accessibilityProps}
    >
      {label || (showPercentage && !indeterminate) ? (
        <View style={styles.headerRow}>
          {label ? (
            <AppText
              variant="caption"
              color="textSecondary"
              weight="medium"
              numberOfLines={1}
              style={styles.label}
            >
              {label}
            </AppText>
          ) : (
            <View style={styles.label} />
          )}
          {showPercentage && !indeterminate ? (
            <AppText variant="caption" color="textPrimary" weight="medium">
              {`${roundedPercent}%`}
            </AppText>
          ) : null}
        </View>
      ) : null}

      <View
        onLayout={handleTrackLayout}
        style={[styles.track, { height, backgroundColor: resolvedTrackColor }]}
      >
        {indeterminate ? (
          <Animated.View
            style={[
              styles.indeterminateBar,
              {
                backgroundColor: resolvedFillColor,
                transform: [{ translateX }],
              },
            ]}
            testID={testID ? `${testID}-indeterminate-bar` : undefined}
          />
        ) : (
          <View
            style={[
              styles.fill,
              {
                width: `${clampedValue}%`,
                backgroundColor: resolvedFillColor,
              },
            ]}
            testID={testID ? `${testID}-fill` : undefined}
          />
        )}
      </View>
    </View>
  );
}

export type { AppProgressProps } from './types';
export default AppProgress;
