import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import {
  AppCard,
  AppContainer,
  AppDivider,
  AppHeader,
  AppText,
  type AppCardVariant,
} from '../src/components/common';
import { colors, radius, spacing } from '../src/theme';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

describe('AppContainer', () => {
  test('renders children in View mode with SafeAreaView by default', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppContainer testID="container-view">
          <AppText>Screen Body</AppText>
        </AppContainer>,
      );
    });

    expect(renderer!.root.findByType(Text).props.children).toBe('Screen Body');
    expect(renderer!.root.findAllByType(ScrollView)).toHaveLength(0);
    expect(renderer!.root.findAllByType(SafeAreaView)).toHaveLength(1);
  });

  test('supports ScrollView mode, custom padding, background, and safeArea=false', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppContainer
          scrollable
          safeArea={false}
          padding="xl"
          backgroundColor="surfaceGreen"
          testID="container-scroll"
        >
          <AppText>Scrollable Body</AppText>
        </AppContainer>,
      );
    });

    expect(renderer!.root.findAllByType(SafeAreaView)).toHaveLength(0);
    const scrollView = renderer!.root.findByType(ScrollView);
    const scrollStyle = StyleSheet.flatten(scrollView.props.style);
    const contentStyle = StyleSheet.flatten(
      scrollView.props.contentContainerStyle,
    );

    expect(scrollStyle.backgroundColor).toBe(colors.surfaceGreen);
    expect(contentStyle.paddingHorizontal).toBe(spacing.xl);
    expect(contentStyle.paddingVertical).toBe(spacing.xl);
  });
});

describe('AppCard', () => {
  test('renders children and all variants with custom padding and radius', async () => {
    const variants: AppCardVariant[] = [
      'default',
      'outlined',
      'elevated',
      'filled',
    ];

    for (const variant of variants) {
      let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppCard
            variant={variant}
            padding="xl"
            radius="sm"
            testID={`card-${variant}`}
          >
            <AppText>{variant}</AppText>
          </AppCard>,
        );
      });

      const hostView = renderer!.root.findAll(
        node =>
          node.props.testID === `card-${variant}` &&
          typeof node.type === 'string',
      )[0];
      const flattened = StyleSheet.flatten(hostView.props.style);

      expect(renderer!.root.findByType(Text).props.children).toBe(variant);
      expect(flattened.padding).toBe(spacing.xl);
      expect(flattened.borderRadius).toBe(radius.sm);
      expect(
        renderer!.root.findAll(
          node => node.props.accessibilityRole === 'button',
        ),
      ).toHaveLength(0);
    }
  });

  test('handles interactive onPress and ignores press when disabled', async () => {
    const onPress = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppCard onPress={onPress} testID="interactive-card">
          <AppText>Tap Card</AppText>
        </AppCard>,
      );
    });

    const pressable = renderer!.root.findAll(
      node => node.props.accessibilityRole === 'button',
    )[0];
    await ReactTestRenderer.act(async () => {
      pressable.props.onPress();
    });
    expect(onPress).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppCard onPress={onPress} disabled testID="interactive-card">
          <AppText>Tap Card</AppText>
        </AppCard>,
      );
    });

    const disabledPressable = renderer!.root.findAll(
      node => node.props.accessibilityRole === 'button',
    )[0];
    expect(disabledPressable.props.disabled).toBe(true);
    expect(disabledPressable.props.onPress).toBeUndefined();
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('AppHeader', () => {
  test('renders title, subtitle, left/right elements, and triggers onBackPress', async () => {
    const onBackPress = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppHeader
          title="Roster Overview"
          subtitle="Ward 4A"
          showBackButton
          onBackPress={onBackPress}
          leftElement={<AppText testID="left-el">L</AppText>}
          rightElement={<AppText testID="right-el">R</AppText>}
          testID="test-header"
        />,
      );
    });

    const texts = renderer!.root
      .findAllByType(Text)
      .map(node => node.props.children);
    expect(texts).toContain('Roster Overview');
    expect(texts).toContain('Ward 4A');
    expect(
      renderer!.root.findByProps({ testID: 'left-el' }).props.children,
    ).toBe('L');
    expect(
      renderer!.root.findByProps({ testID: 'right-el' }).props.children,
    ).toBe('R');

    const backButton = renderer!.root.findAll(
      node => node.props.testID === 'test-header-back-button',
    )[0];
    await ReactTestRenderer.act(async () => {
      backButton.props.onPress();
    });
    expect(onBackPress).toHaveBeenCalledTimes(1);
  });

  test('hides back button by default and truncates long titles cleanly', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppHeader
          title="Very Long Hospital Department Title That Should Truncate Without Overlapping"
          testID="plain-header"
        />,
      );
    });

    expect(
      renderer!.root.findAll(
        node => node.props.testID === 'plain-header-back-button',
      ),
    ).toHaveLength(0);

    const titleText = renderer!.root.findByType(Text);
    expect(titleText.props.numberOfLines).toBe(1);
    expect(titleText.props.ellipsizeMode).toBe('tail');
  });
});

describe('AppDivider', () => {
  test('renders horizontal and vertical orientations with custom color, thickness, and spacing', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <View>
          <AppDivider testID="div-default" />
          <AppDivider
            orientation="vertical"
            color="primary"
            thickness={2}
            spacing="md"
            testID="div-vertical"
          />
        </View>,
      );
    });

    const defaultStyle = StyleSheet.flatten(
      renderer!.root.findByProps({ testID: 'div-default' }).findByType(View)
        .props.style,
    );
    expect(defaultStyle.width).toBe('100%');
    expect(defaultStyle.height).toBe(1);
    expect(defaultStyle.backgroundColor).toBe(colors.border);

    const verticalStyle = StyleSheet.flatten(
      renderer!.root.findByProps({ testID: 'div-vertical' }).findByType(View)
        .props.style,
    );
    expect(verticalStyle.alignSelf).toBe('stretch');
    expect(verticalStyle.width).toBe(2);
    expect(verticalStyle.marginHorizontal).toBe(spacing.md);
    expect(verticalStyle.backgroundColor).toBe(colors.primary);
  });
});
