import React from 'react';
import { ScrollView, View, type ColorValue, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  colors,
  screenPadding,
  spacing,
  type ColorToken,
  type SpacingToken,
} from '../../../theme';
import { styles } from './styles';
import type { AppContainerProps } from './types';

const resolveSpacing = (
  value: SpacingToken | number | undefined,
): number | undefined => {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? value : spacing[value];
};

const resolveColor = (
  value: ColorToken | ColorValue | undefined,
): ColorValue => {
  if (value === undefined) return colors.background;
  if (typeof value === 'string' && value in colors) {
    return colors[value as ColorToken];
  }
  return value;
};

export function AppContainer({
  children,
  scrollRef,
  padding,
  paddingHorizontal,
  paddingVertical,
  backgroundColor,
  scrollable = false,
  safeArea = true,
  edges,
  style,
  contentContainerStyle,
  keyboardShouldPersistTaps = 'handled',
  showsVerticalScrollIndicator = false,
  showsHorizontalScrollIndicator,
  bounces,
  refreshControl,
  scrollEnabled,
  onScroll,
  scrollEventThrottle,
  horizontal,
  stickyHeaderIndices,
  contentInsetAdjustmentBehavior,
  ...viewProps
}: AppContainerProps) {
  const resolvedBackgroundColor = resolveColor(backgroundColor);
  const basePadding = resolveSpacing(padding);
  const resolvedHorizontal =
    resolveSpacing(paddingHorizontal) ??
    basePadding ??
    screenPadding.horizontal;
  const resolvedVertical = resolveSpacing(paddingVertical) ?? basePadding;

  const spacingStyle = {
    paddingHorizontal: resolvedHorizontal,
    ...(resolvedVertical !== undefined
      ? { paddingVertical: resolvedVertical }
      : !scrollable
        ? { paddingVertical: 0 }
        : undefined),
  };

  if (scrollable) {
    const scrollView = (
      <ScrollView
        ref={scrollRef}
        style={[
          styles.flex,
          !safeArea && { backgroundColor: resolvedBackgroundColor },
          !safeArea && style,
        ]}
        contentContainerStyle={[
          styles.scrollContent,
          spacingStyle,
          contentContainerStyle,
        ]}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        showsVerticalScrollIndicator={showsVerticalScrollIndicator}
        showsHorizontalScrollIndicator={showsHorizontalScrollIndicator}
        bounces={bounces}
        refreshControl={refreshControl}
        scrollEnabled={scrollEnabled}
        onScroll={onScroll}
        scrollEventThrottle={scrollEventThrottle}
        horizontal={horizontal}
        stickyHeaderIndices={stickyHeaderIndices}
        contentInsetAdjustmentBehavior={contentInsetAdjustmentBehavior}
        {...viewProps}
      >
        {children}
      </ScrollView>
    );

    if (!safeArea) {
      return scrollView;
    }

    return (
      <SafeAreaView
        edges={edges}
        style={[
          styles.safeArea,
          { backgroundColor: resolvedBackgroundColor },
          style,
        ]}
      >
        {scrollView}
      </SafeAreaView>
    );
  }

  const ContainerComponent: React.ComponentType<ViewProps> = safeArea
    ? SafeAreaView
    : View;

  return (
    <ContainerComponent
      {...(safeArea ? { edges } : undefined)}
      style={[
        styles.flex,
        { backgroundColor: resolvedBackgroundColor },
        spacingStyle,
        style,
      ]}
      {...viewProps}
    >
      {children}
    </ContainerComponent>
  );
}

export type { AppContainerProps } from './types';
export default AppContainer;
