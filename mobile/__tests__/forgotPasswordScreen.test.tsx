import React from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Text, TextInput } from 'react-native';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import { AppIcon } from '../src/components/common';
import { AuthLayout } from '../src/layout';
import RootNavigator from '../src/navigation';
import * as navigationRefModule from '../src/navigation/navigationRef';
import { routes } from '../src/navigation/routes';
import { store } from '../src/redux';
import ForgotPasswordScreen from '../src/screen/auth/forgotPassword';
import LoginScreen from '../src/screen/auth/login';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const flushPromises = () =>
  new Promise<void>(resolve => setImmediate(resolve));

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

describe('ForgotPasswordScreen & Auth Navigation', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('1-3. renders AuthLayout, title, subtitle, Email Input, Send Reset Link button, and Back to Login without icons or header/footer', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<ForgotPasswordScreen />);
    });

    const texts = collectTexts(renderer!);
    expect(texts).toContain('Forgot Password?');
    expect(texts).toContain(
      'Enter your registered email address to reset your password.',
    );
    expect(texts).toContain('Email Address');
    expect(texts).toContain('Send Reset Link');
    expect(texts).toContain('Back to Login');
    expect(texts).not.toContain('VARDAAN');

    const authLayout = renderer!.root.findByType(AuthLayout);
    expect(authLayout.props.showBackButton).toBeFalsy();
    expect(authLayout.props.footer).toBeUndefined();
    expect(
      renderer!.root.findAllByProps({ testID: 'forgot-password-screen-footer' }),
    ).toHaveLength(0);

    const emailInput = renderer!.root
      .findByProps({ testID: 'forgot-password-email-input' })
      .findByType(TextInput);
    expect(emailInput.props.placeholder).toBe('Enter your email address');
    expect(emailInput.props.keyboardType).toBe('email-address');
    expect(emailInput.props.autoCapitalize).toBe('none');
    expect(emailInput.props.accessibilityLabel).toBe('Email Address');

    expect(renderer!.root.findAllByType(AppIcon)).toHaveLength(0);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('4-5. validates empty email and invalid email format', async () => {
    const onSubmitForgotPassword = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <ForgotPasswordScreen onSubmitForgotPassword={onSubmitForgotPassword} />,
      );
    });

    const submitBtn = renderer!.root.findAll(
      node =>
        node.props?.accessibilityRole === 'button' &&
        node.props?.testID === 'forgot-password-submit-button',
    )[0];

    // Empty submission
    await ReactTestRenderer.act(async () => {
      submitBtn.props.onPress();
    });
    expect(collectTexts(renderer!)).toContain('Email address is required');
    expect(onSubmitForgotPassword).not.toHaveBeenCalled();

    // Invalid email submission
    const emailInput = renderer!.root
      .findByProps({ testID: 'forgot-password-email-input' })
      .findByType(TextInput);
    await ReactTestRenderer.act(async () => {
      emailInput.props.onChangeText('not-an-email');
    });
    await ReactTestRenderer.act(async () => {
      submitBtn.props.onPress();
    });
    expect(collectTexts(renderer!)).toContain(
      'Please enter a valid email address',
    );
    expect(onSubmitForgotPassword).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('6-8. trims email before submission, shows loading state, prevents duplicate submissions, and resets state', async () => {
    let resolveSubmit: (() => void) | undefined;
    const onSubmitForgotPassword = jest.fn(
      () =>
        new Promise<void>(resolve => {
          resolveSubmit = resolve;
        }),
    );

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <ForgotPasswordScreen
          onSubmitForgotPassword={onSubmitForgotPassword}
        />,
      );
    });

    const emailInput = renderer!.root
      .findByProps({ testID: 'forgot-password-email-input' })
      .findByType(TextInput);
    const getSubmitBtn = () =>
      renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'forgot-password-submit-button',
      )[0];

    await ReactTestRenderer.act(async () => {
      emailInput.props.onChangeText('  admin@vardaan.org  ');
    });

    await ReactTestRenderer.act(async () => {
      getSubmitBtn().props.onPress();
    });

    expect(onSubmitForgotPassword).toHaveBeenCalledTimes(1);
    expect(onSubmitForgotPassword).toHaveBeenCalledWith({
      email: 'admin@vardaan.org',
    });

    // Loading state and duplicate submission guard
    expect(getSubmitBtn().props.disabled).toBe(true);
    expect(getSubmitBtn().props.accessibilityState).toEqual({
      disabled: true,
      busy: true,
    });
    expect(getSubmitBtn().props.onPress).toBeUndefined();
    expect(renderer!.root.findAllByType(ActivityIndicator)).toHaveLength(1);

    await ReactTestRenderer.act(async () => {
      resolveSubmit?.();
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

  test('9-10. navigates between LoginScreen and ForgotPasswordScreen via registered auth stack routes', async () => {
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(true);
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockReturnValue({
      remove: jest.fn(),
    });
    jest.spyOn(Animated, 'sequence').mockImplementation(() => ({
      start: jest.fn(cb => cb?.({ finished: true })),
      stop: jest.fn(),
      reset: jest.fn(),
    }));

    const navigateSpy = jest.spyOn(navigationRefModule, 'navigate');
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <RootNavigator />
        </Provider>,
      );
      await flushPromises();
    });

    // Verify ForgotPasswordScreen is registered in the unauthenticated stack
    const registeredRoutes =
      navigationRefModule.navigationRef.getRootState()?.routeNames ?? [];
    expect(registeredRoutes).toContain(routes.authentication.login);
    expect(registeredRoutes).toContain(routes.authentication.forgotPassword);
    expect(
      navigationRefModule.navigationRef.getCurrentRoute()?.name,
    ).toBe(routes.authentication.login);

    // LoginScreen Forgot Password -> ForgotPasswordScreen
    const forgotBtn = renderer!.root.findAll(
      node =>
        node.props?.accessibilityRole === 'button' &&
        node.props?.testID === 'login-forgot-password-button',
    )[0];
    await ReactTestRenderer.act(async () => {
      forgotBtn.props.onPress();
    });

    expect(navigateSpy).toHaveBeenCalledWith(
      routes.authentication.forgotPassword,
    );
    expect(
      navigationRefModule.navigationRef.getCurrentRoute()?.name,
    ).toBe(routes.authentication.forgotPassword);

    // ForgotPasswordScreen Back to Login -> LoginScreen
    const backToLoginBtn = renderer!.root.findAll(
      node =>
        node.props?.accessibilityRole === 'button' &&
        node.props?.testID === 'forgot-password-back-link',
    )[0];
    await ReactTestRenderer.act(async () => {
      backToLoginBtn.props.onPress();
    });

    expect(navigateSpy).toHaveBeenCalledWith(routes.authentication.login);
    expect(
      navigationRefModule.navigationRef.getCurrentRoute()?.name,
    ).toBe(routes.authentication.login);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });

    // Standalone unit verification for default navigation helpers on both screens
    const standaloneSpy = jest
      .spyOn(navigationRefModule, 'navigate')
      .mockReturnValue(true);

    let loginRenderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      loginRenderer = ReactTestRenderer.create(<LoginScreen />);
    });
    const standaloneForgotBtn = loginRenderer!.root.findAll(
      node =>
        node.props?.accessibilityRole === 'button' &&
        node.props?.testID === 'login-forgot-password-button',
    )[0];
    await ReactTestRenderer.act(async () => {
      standaloneForgotBtn.props.onPress();
    });
    expect(standaloneSpy).toHaveBeenCalledWith(
      routes.authentication.forgotPassword,
    );
    await ReactTestRenderer.act(async () => {
      loginRenderer?.unmount();
    });
  });
});
