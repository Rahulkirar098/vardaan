import React from 'react';
import { KeyboardAvoidingView, StyleSheet, Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { AppButton, AppCard, AppContainer, AppInput, AppText } from '../src/components/common';
import { AuthLayout } from '../src/layout';
import { colors } from '../src/theme';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

describe('AuthLayout', () => {
  it('renders decorative non-blocking waves, keyboard-avoiding scrollable container, and elevated card without a brand header', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AuthLayout
          footer={<AppText variant="caption">Footer Note</AppText>}
          subtitle="Access your account"
          title="Welcome back"
        >
          <AppInput
            label="Email"
            onChangeText={() => {}}
            placeholder="you@example.com"
            value=""
          />
          <AppButton onPress={() => {}} title="Sign In" />
        </AuthLayout>,
      );
    });

    const screenRoot = renderer!.root.findByProps({ testID: 'auth-layout' });
    expect(StyleSheet.flatten(screenRoot.props.style)).toMatchObject({
      backgroundColor: colors.white,
    });

    const waves = renderer!.root.findByProps({ testID: 'auth-layout-waves' });
    expect(waves.props.accessible).toBe(false);
    expect(waves.props.pointerEvents).toBe('none');

    const kav = renderer!.root.findByType(KeyboardAvoidingView);
    expect(kav).toBeDefined();

    const container = renderer!.root.findByType(AppContainer);
    expect(container.props.safeArea).toBe(true);
    expect(container.props.scrollable).toBe(true);
    expect(container.props.paddingHorizontal).toBe('lg');
    expect(container.props.keyboardShouldPersistTaps).toBe('handled');

    const card = renderer!.root.findByType(AppCard);
    expect(card.props.variant).toBe('elevated');
    expect(card.props.padding).toBe('xl');
    expect(card.props.radius).toBe('xl');

    expect(
      renderer!.root.findAllByProps({ testID: 'auth-layout-brand-header' }),
    ).toHaveLength(0);

    const cardTitle = renderer!.root
      .findByProps({ testID: 'auth-layout-title' })
      .findByType(Text);
    expect(cardTitle.props.children).toBe('Welcome back');

    const cardSubtitle = renderer!.root
      .findByProps({ testID: 'auth-layout-subtitle' })
      .findByType(Text);
    expect(cardSubtitle.props.children).toBe('Access your account');

    expect(
      renderer!.root.findByProps({ testID: 'auth-layout-footer' }),
    ).toBeDefined();

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  it('supports long wrapping titles/subtitles, optional back button, and optional footer omission', async () => {
    const onBackPress = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AuthLayout
          onBackPress={onBackPress}
          showBackButton
          subtitle="A very long descriptive subtitle explaining account recovery steps across narrow mobile screens without clipping"
          testID="custom-auth"
          title="Forgot Your VARDAAN Account Password?"
        >
          <Text>Dynamic Form Content</Text>
        </AuthLayout>,
      );
    });

    expect(
      renderer!.root.findAllByProps({ testID: 'custom-auth-footer' }),
    ).toHaveLength(0);

    const backButton = renderer!.root.findAll(
      node =>
        node.props?.accessibilityRole === 'button' &&
        node.props?.testID === 'custom-auth-back-button',
    )[0];
    expect(backButton).toBeDefined();

    await ReactTestRenderer.act(async () => {
      backButton.props.onPress();
    });
    expect(onBackPress).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });
});
