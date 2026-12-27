import React from 'react';
import { Pressable, View, type ColorValue } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { colors, glassColors, type ColorToken } from '../../../theme';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppHeaderProps } from './types';

const BACK_BUTTON_HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

const resolveColor = (
  value: ColorToken | ColorValue | undefined,
): ColorValue => {
  if (value === undefined) return glassColors.surfaceStrong;
  if (typeof value === 'string' && value in colors) {
    return colors[value as ColorToken];
  }
  return value;
};

export function AppHeader({
  title,
  subtitle,
  showBackButton = false,
  onBackPress,
  leftElement,
  rightElement,
  backgroundColor,
  titleAlignment = 'left',
  safeArea = false,
  style,
  testID,
  ...accessibilityProps
}: AppHeaderProps) {
  const resolvedBackgroundColor = resolveColor(backgroundColor);
  const isCentered = titleAlignment === 'center';
  const hasLeftContent = showBackButton || Boolean(leftElement);
  const hasRightContent = Boolean(rightElement);

  const headerContent = (
    <View style={[styles.container, style]}>
      {hasLeftContent || isCentered ? (
        <View
          style={[
            styles.leftSlot,
            isCentered && styles.centeredSlotMinWidth,
          ]}
        >
          {showBackButton ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={BACK_BUTTON_HIT_SLOP}
              onPress={onBackPress}
              testID={testID ? `${testID}-back-button` : 'header-back-button'}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.backButtonPressed,
              ]}
            >
              <AppIcon
                icon={ArrowLeft}
                size="lg"
                color={colors.textPrimary}
              />
            </Pressable>
          ) : null}
          {leftElement}
        </View>
      ) : null}

      <View
        style={[
          styles.titleContainer,
          isCentered && styles.titleCentered,
        ]}
      >
        <AppText
          variant="h3"
          weight="bold"
          color="textPrimary"
          align={isCentered ? 'center' : 'left'}
          numberOfLines={1}
          ellipsizeMode="tail"
          accessibilityRole="header"
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText
            variant="caption"
            color="textSecondary"
            align={isCentered ? 'center' : 'left'}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {hasRightContent || isCentered ? (
        <View
          style={[
            styles.rightSlot,
            isCentered && styles.centeredSlotMinWidth,
          ]}
        >
          {rightElement}
        </View>
      ) : null}
    </View>
  );

  if (safeArea) {
    return (
      <SafeAreaView
        edges={['top', 'left', 'right']}
        testID={testID}
        style={[styles.wrapper, { backgroundColor: resolvedBackgroundColor }]}
        {...accessibilityProps}
      >
        {headerContent}
      </SafeAreaView>
    );
  }

  return (
    <View
      testID={testID}
      style={[styles.wrapper, { backgroundColor: resolvedBackgroundColor }]}
      {...accessibilityProps}
    >
      {headerContent}
    </View>
  );
}

export type { AppHeaderProps, AppHeaderTitleAlignment } from './types';
export default AppHeader;
