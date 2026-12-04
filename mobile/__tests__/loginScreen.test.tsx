import React from 'react';
import { ActivityIndicator, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { AppIcon } from '../src/components/common';
import LoginScreen from '../src/screen/auth/login';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

function collectTexts(renderer: ReactTestRenderer.ReactTestRenderer): string[] {
  return renderer.root
    .findAllByType(Text)
    .map(node => node.props?.children)
    .flat()
    .filter(
      (item): item is string =>
        typeof item === 'string' && item.trim().length > 0,
    );
}

describe('LoginScreen', () => {
  test('renders AuthLayout card, Email field, Password field without visibility toggle, Forgot Password with no brand header, icons, checkbox, or footer', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<LoginScreen />);
    });

    const texts = collectTexts(renderer!);
    expect(texts).not.toContain('VARDAAN');
    expect(texts).not.toContain('Healthcare Workforce Management');
    expect(texts).toContain('Welcome Back!');
    expect(texts).toContain('Sign in to continue to your account.');
    expect(texts).toContain('Email Address');
    expect(texts).toContain('Password');
    expect(texts).not.toContain('Remember me');
    expect(texts).toContain('Forgot Password?');
    expect(texts).toContain('Sign In');
    expect(texts).not.toContain('© Vardaan Healthcare.');

    expect(
      renderer!.root.findAllByProps({ testID: 'login-remember-checkbox' }),
    ).toHaveLength(0);
    expect(
      renderer!.root.findAllByProps({ testID: 'login-footer-text' }),
    ).toHaveLength(0);
    expect(
      renderer!.root.findAllByProps({ testID: 'login-screen-footer' }),
    ).toHaveLength(0);

    const emailInput = renderer!.root
      .findByProps({ testID: 'login-email-input' })
      .findByType(TextInput);
    expect(emailInput.props.placeholder).toBe('Enter your email address');
    expect(emailInput.props.keyboardType).toBe('email-address');
    expect(emailInput.props.autoCapitalize).toBe('none');

    const passwordInput = renderer!.root
      .findByProps({ testID: 'login-password-input' })
      .findByType(TextInput);
    expect(passwordInput.props.placeholder).toBe('Enter your password');
    expect(passwordInput.props.secureTextEntry).toBe(true);

    // Password visibility toggle must be absent
    expect(
      renderer!.root.findAllByProps({
        testID: 'login-password-input-password-toggle',
      }),
    ).toHaveLength(0);

    // Zero AppIcon instances when checkbox is unchecked and no decorative icons exist
    expect(renderer!.root.findAllByType(AppIcon)).toHaveLength(0);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('4-6. shows empty email, invalid email, and empty password validation errors', async () => {
    const onSubmitLogin = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LoginScreen onSubmitLogin={onSubmitLogin} />,
      );
    });

    const submitBtn = renderer!.root.findAll(
      node =>
        node.props?.accessibilityRole === 'button' &&
        node.props?.testID === 'login-submit-button',
    )[0];

    // Empty submission
    await ReactTestRenderer.act(async () => {
      submitBtn.props.onPress();
    });

    let texts = collectTexts(renderer!);
    expect(texts).toContain('Email address is required');
    expect(texts).toContain('Password is required');
    expect(onSubmitLogin).not.toHaveBeenCalled();

    // Invalid email format
    const emailInput = renderer!.root
      .findByProps({ testID: 'login-email-input' })
      .findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      emailInput.props.onChangeText('invalid-email');
    });
    await ReactTestRenderer.act(async () => {
      submitBtn.props.onPress();
    });

    texts = collectTexts(renderer!);
    expect(texts).toContain('Please enter a valid email address');
    expect(texts).toContain('Password is required');
    expect(onSubmitLogin).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('trims email, triggers submission, displays loading state, prevents duplicate submits, and resets loading state', async () => {
    let resolvePendingSubmit: (() => void) | undefined;
    const onSubmitLogin = jest.fn(
      () =>
        new Promise<void>(resolve => {
          resolvePendingSubmit = resolve;
        }),
    );
    const onForgotPasswordPress = jest.fn();

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <LoginScreen
          onForgotPasswordPress={onForgotPasswordPress}
          onSubmitLogin={onSubmitLogin}
        />,
      );
    });

    const emailInput = renderer!.root
      .findByProps({ testID: 'login-email-input' })
      .findByType(TextInput);
    const passwordInput = renderer!.root
      .findByProps({ testID: 'login-password-input' })
      .findByType(TextInput);
    const forgotBtn = renderer!.root.findAll(
      node =>
        node.props?.accessibilityRole === 'button' &&
        node.props?.testID === 'login-forgot-password-button',
    )[0];
    const getSubmitBtn = () =>
      renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'login-submit-button',
      )[0];

    await ReactTestRenderer.act(async () => {
      forgotBtn.props.onPress();
    });
    expect(onForgotPasswordPress).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      emailInput.props.onChangeText('  nurse@vardaan.org  ');
      passwordInput.props.onChangeText('Secret@123');
    });

    // Submit valid form -> enters loading state before promise resolves
    await ReactTestRenderer.act(async () => {
      getSubmitBtn().props.onPress();
    });

    expect(onSubmitLogin).toHaveBeenCalledTimes(1);
    expect(onSubmitLogin).toHaveBeenCalledWith({
      email: 'nurse@vardaan.org',
      password: 'Secret@123',
    });
    expect(getSubmitBtn().props.disabled).toBe(true);
    expect(getSubmitBtn().props.accessibilityState).toEqual({
      disabled: true,
      busy: true,
    });
    expect(renderer!.root.findAllByType(ActivityIndicator)).toHaveLength(1);

    // Attempt duplicate press while loading
    expect(getSubmitBtn().props.onPress).toBeUndefined();

    // Complete async submit -> resets loading state cleanly
    await ReactTestRenderer.act(async () => {
      resolvePendingSubmit?.();
    });

    expect(getSubmitBtn().props.disabled).toBe(false);
    expect(getSubmitBtn().props.accessibilityState).toEqual({
      disabled: false,
      busy: false,
    });
    expect(renderer!.root.findAllByType(ActivityIndicator)).toHaveLength(0);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });
});
