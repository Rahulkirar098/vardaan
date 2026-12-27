import React from 'react';
import { ScrollView, View, type ColorValue, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  colors,
  glassColors,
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
  if (value === undefined) return glassColors.canvas;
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
  const showAmbientGlow = backgroundColor === undefined && safeArea;

  const ambientBackdrop = showAmbientGlow ? (
    <Svg
      accessible={false}
      pointerEvents="none"
      preserveAspectRatio="none"
      style={styles.ambientGlow}
      viewBox="0 0 375 812"
      width="100%"
      height="100%"
    >
      <Defs>
        <LinearGradient id="vardaanGlassBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={glassColors.canvasPink} stopOpacity={0.78} />
          <Stop offset="48%" stopColor={glassColors.canvasSky} stopOpacity={0.85} />
          <Stop offset="100%" stopColor={glassColors.canvasMint} stopOpacity={0.82} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="375" height="812" fill="url(#vardaanGlassBg)" />
      <Circle cx="320" cy="110" r="145" fill={glassColors.iosPink} fillOpacity={0.22} />
      <Circle cx="320" cy="110" r="90" fill={glassColors.iosPink} fillOpacity={0.14} />
      <Circle cx="52" cy="675" r="165" fill={glassColors.iosGreen} fillOpacity={0.22} />
      <Circle cx="52" cy="675" r="105" fill={glassColors.iosGreen} fillOpacity={0.14} />
    </Svg>
  ) : null;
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
        {ambientBackdrop}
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
      {ambientBackdrop}
      {children}
    </ContainerComponent>
  );
}

export type { AppContainerProps } from './types';
export default AppContainer;
