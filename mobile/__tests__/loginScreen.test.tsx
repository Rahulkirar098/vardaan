import React from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Linking,
  Text,
  TextInput,
} from 'react-native';
import { AxiosError, AxiosHeaders } from 'axios';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { AppIcon } from '../src/components/common';
import * as navigationRefModule from '../src/navigation/navigationRef';
import { routes } from '../src/navigation/routes';
import { store } from '../src/redux';
import { setUnauthenticated } from '../src/redux/reducer/auth';
import LoginScreen from '../src/screen/auth/login';
import {
  API_ENDPOINTS,
  apiClient,
  PUBLIC_WEB_URLS,
  resetApiAuthHandlers,
  type LoginResponse,
} from '../src/services/api';
import { getAuthToken } from '../src/services/storage';
import { __resetMockKeychain } from '../__mocks__/react-native-keychain';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const flushPromises = () =>
  new Promise<void>(resolve => setImmediate(resolve));

function renderLoginScreen() {
  return ReactTestRenderer.create(
    <Provider store={store}>
      <LoginScreen />
    </Provider>,
  );
}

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
  afterEach(() => {
    store.dispatch(setUnauthenticated());
    resetApiAuthHandlers();
    __resetMockKeychain();
    jest.restoreAllMocks();
  });

  test('renders AuthLayout card, Email field, Password field with visibility toggle, Forgot Password with no brand header, checkbox, or footer', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderLoginScreen();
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

    const getPasswordInput = () =>
      renderer!.root
        .findByProps({ testID: 'login-password-input' })
        .findByType(TextInput);
    expect(getPasswordInput().props.placeholder).toBe('Enter your password');
    expect(getPasswordInput().props.secureTextEntry).toBe(true);

    // Password visibility toggle works cleanly (only the password toggle icon renders)
    const getPasswordToggle = () =>
      renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'login-password-input-password-toggle',
      )[0];
    expect(getPasswordToggle()).toBeDefined();
    expect(getPasswordToggle().props.accessibilityLabel).toBe('Show password');
    expect(renderer!.root.findAllByType(AppIcon)).toHaveLength(1);

    await ReactTestRenderer.act(async () => {
      getPasswordToggle().props.onPress();
    });
    expect(getPasswordInput().props.secureTextEntry).toBe(false);
    expect(getPasswordToggle().props.accessibilityLabel).toBe('Hide password');

    await ReactTestRenderer.act(async () => {
      getPasswordToggle().props.onPress();
    });
    expect(getPasswordInput().props.secureTextEntry).toBe(true);
    expect(getPasswordToggle().props.accessibilityLabel).toBe('Show password');

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('4-6. shows empty email, invalid email, and empty password validation errors', async () => {
    const postSpy = jest.spyOn(apiClient, 'post');
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderLoginScreen();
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
    expect(postSpy).not.toHaveBeenCalled();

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
    expect(postSpy).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('trims email, triggers submission, displays loading state, prevents duplicate submits, and resets loading state', async () => {
    let resolvePendingSubmit: ((value: { data: LoginResponse }) => void) | undefined;
    const postSpy = jest.spyOn(apiClient, 'post').mockImplementation(
      () =>
        new Promise<{ data: LoginResponse }>(resolve => {
          resolvePendingSubmit = resolve;
        }),
    );
    const navigateSpy = jest
      .spyOn(navigationRefModule, 'navigate')
      .mockReturnValue(true);

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderLoginScreen();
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
    expect(navigateSpy).toHaveBeenCalledTimes(1);
    expect(navigateSpy).toHaveBeenCalledWith(
      routes.authentication.forgotPassword,
    );

    await ReactTestRenderer.act(async () => {
      emailInput.props.onChangeText('  nurse@vardaan.org  ');
      passwordInput.props.onChangeText('Secret@123');
    });

    // Submit valid form -> enters loading state before promise resolves
    await ReactTestRenderer.act(async () => {
      getSubmitBtn().props.onPress();
    });

    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.login, {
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
      resolvePendingSubmit?.({
        data: {
          success: true,
          message: 'Login successful',
          data: {
            token: 'jwt-loading-test',
            user: {
              id: 'user-1',
              name: 'Nurse User',
              email: 'nurse@vardaan.org',
              phone: null,
              role: 'employee',
              hospitalId: null,
              hospitalName: null,
              employeeId: null,
              positionName: null,
              status: 'active',
              permissions: [],
              modules: ['core'],
            },
          },
        },
      });
      await flushPromises();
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

  test('authenticates via login API, saves token to Keychain, and updates Redux auth state', async () => {
    const mockResponse: LoginResponse = {
      success: true,
      message: 'Login successful',
      data: {
        token: 'jwt-login-token-123',
        user: {
          id: 'user-42',
          name: 'Dr. Meera Nair',
          email: 'meera@vardaan.org',
          phone: '9876543210',
          role: 'employee',
          hospitalId: 'hosp-1',
          hospitalName: 'Vardaan General',
          employeeId: 'emp-42',
          positionName: 'Staff Nurse',
          status: 'active',
          permissions: ['roster.view'],
          modules: ['core', 'hrms'],
        },
      },
    };

    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockResolvedValueOnce({ data: mockResponse });

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderLoginScreen();
    });

    const emailInput = renderer!.root
      .findByProps({ testID: 'login-email-input' })
      .findByType(TextInput);
    const passwordInput = renderer!.root
      .findByProps({ testID: 'login-password-input' })
      .findByType(TextInput);
    const submitBtn = renderer!.root.findAll(
      node =>
        node.props?.accessibilityRole === 'button' &&
        node.props?.testID === 'login-submit-button',
    )[0];

    await ReactTestRenderer.act(async () => {
      emailInput.props.onChangeText('  meera@vardaan.org  ');
      passwordInput.props.onChangeText('Secret@123');
    });

    await ReactTestRenderer.act(async () => {
      submitBtn.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.login, {
      email: 'meera@vardaan.org',
      password: 'Secret@123',
    });
    expect(await getAuthToken()).toBe('jwt-login-token-123');
    expect(store.getState().auth).toEqual({
      status: 'authenticated',
      user: mockResponse.data.user,
      accessToken: 'jwt-login-token-123',
    });

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('displays normalized API error banner on login failure and clears it when editing fields', async () => {
    const headers = new AxiosHeaders();
    const apiFailure = new AxiosError(
      'Request failed with status code 401',
      'ERR_BAD_REQUEST',
      { headers },
      undefined,
      {
        status: 401,
        statusText: 'Unauthorized',
        headers,
        config: { headers },
        data: {
          success: false,
          message: 'Invalid email or password',
        },
      },
    );

    jest.spyOn(apiClient, 'post').mockRejectedValueOnce(apiFailure);

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderLoginScreen();
    });

    const getEmailInput = () =>
      renderer!.root
        .findByProps({ testID: 'login-email-input' })
        .findByType(TextInput);
    const getPasswordInput = () =>
      renderer!.root
        .findByProps({ testID: 'login-password-input' })
        .findByType(TextInput);
    const getSubmitBtn = () =>
      renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'login-submit-button',
      )[0];

    await ReactTestRenderer.act(async () => {
      getEmailInput().props.onChangeText('nurse@vardaan.org');
      getPasswordInput().props.onChangeText('wrong-password');
    });

    await ReactTestRenderer.act(async () => {
      getSubmitBtn().props.onPress();
      await flushPromises();
    });

    expect(await getAuthToken()).toBeNull();
    expect(store.getState().auth.status).not.toBe('authenticated');

    const errorBanner = renderer!.root.findByProps({
      testID: 'login-error-banner',
    });
    expect(errorBanner).toBeDefined();
    expect(collectTexts(renderer!)).toContain('Invalid email or password');
    expect(getSubmitBtn().props.disabled).toBe(false);

    // Editing a field clears the stale error banner
    await ReactTestRenderer.act(async () => {
      getPasswordInput().props.onChangeText('corrected-password');
    });

    expect(
      renderer!.root.findAllByProps({ testID: 'login-error-banner' }),
    ).toHaveLength(0);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('App navigates from LoginScreen to Overview drawer flow after login and attaches Bearer token for protected requests', async () => {
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(true);
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockReturnValue({
      remove: jest.fn(),
    } as unknown as ReturnType<typeof AccessibilityInfo.addEventListener>);
    jest.spyOn(Animated, 'sequence').mockImplementation(() => ({
      start: jest.fn(),
      stop: jest.fn(),
      reset: jest.fn(),
    }));

    const mockResponse: LoginResponse = {
      success: true,
      message: 'Login successful',
      data: {
        token: 'jwt-app-token',
        user: {
          id: 'user-99',
          name: 'Admin User',
          email: 'admin@vardaan.org',
          phone: null,
          role: 'admin',
          hospitalId: 'hosp-9',
          hospitalName: 'Vardaan Medical',
          employeeId: null,
          positionName: null,
          status: 'active',
          permissions: [],
          modules: ['core'],
        },
      },
    };

    const originalAdapter = apiClient.defaults.adapter;
    let capturedAuthHeader: unknown;
    apiClient.defaults.adapter = async config => {
      if (config.url?.includes(API_ENDPOINTS.auth.login)) {
        return {
          data: mockResponse,
          status: 200,
          statusText: 'OK',
          headers: new AxiosHeaders(),
          config,
        };
      }

      if (
        config.url?.includes('/hrms/') ||
        config.url?.includes(API_ENDPOINTS.hospital.overview)
      ) {
        return {
          data: { success: true, data: null },
          status: 200,
          statusText: 'OK',
          headers: new AxiosHeaders(),
          config,
        };
      }

      capturedAuthHeader = config.headers?.Authorization;
      const headers = new AxiosHeaders();
      throw new AxiosError('Expired', 'ERR_BAD_REQUEST', config, undefined, {
        status: 401,
        statusText: 'Unauthorized',
        headers,
        config,
        data: { success: false, message: 'Session expired' },
      });
    };

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    try {
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<App />);
        await flushPromises();
      });

      expect(
        navigationRefModule.navigationRef.getCurrentRoute()?.name,
      ).toBe(routes.authentication.login);

      const emailInput = renderer!.root
        .findByProps({ testID: 'login-email-input' })
        .findByType(TextInput);
      const passwordInput = renderer!.root
        .findByProps({ testID: 'login-password-input' })
        .findByType(TextInput);
      const submitBtn = renderer!.root.findAll(
        node =>
          node.props?.accessibilityRole === 'button' &&
          node.props?.testID === 'login-submit-button',
      )[0];

      await ReactTestRenderer.act(async () => {
        emailInput.props.onChangeText('admin@vardaan.org');
        passwordInput.props.onChangeText('Admin@123');
      });

      await ReactTestRenderer.act(async () => {
        submitBtn.props.onPress();
        await flushPromises();
      });

      expect(
        navigationRefModule.navigationRef.getCurrentRoute()?.name,
      ).toBe(routes.main.overview);
      expect(navigationRefModule.navigationRef.canGoBack()).toBe(false);
      expect(
        collectTexts(renderer!).some(t =>
          /^Good (morning|afternoon|evening), Admin User$/.test(t),
        ),
      ).toBe(true);
      expect(
        renderer!.root.findByProps({ testID: 'drawer-hamburger-button' }),
      ).toBeDefined();

      // Protected request automatically injects Bearer token and triggers 401 logout cleanup
      await ReactTestRenderer.act(async () => {
        await expect(apiClient.get(API_ENDPOINTS.auth.me)).rejects.toMatchObject({
          statusCode: 401,
          isUnauthorized: true,
        });
        await flushPromises();
      });

      expect(capturedAuthHeader).toBe('Bearer jwt-app-token');
      expect(await getAuthToken()).toBeNull();
      expect(store.getState().auth.status).toBe('unauthenticated');
      expect(
        navigationRefModule.navigationRef.getCurrentRoute()?.name,
      ).toBe(routes.authentication.login);
    } finally {
      apiClient.defaults.adapter = originalAdapter;
      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    }
  });

  test('provides in-app About Us, Privacy Policy, Terms & Policies navigation and Account Deletion link on LoginScreen', async () => {
    const openUrlSpy = jest
      .spyOn(Linking, 'openURL')
      .mockResolvedValue();
    const navigateSpy = jest
      .spyOn(navigationRefModule, 'navigate')
      .mockReturnValue(true);

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderLoginScreen();
    });

    const aboutLink = renderer!.root.findByProps({
      testID: 'login-about-us-link',
    });
    const privacyLink = renderer!.root.findByProps({
      testID: 'login-privacy-policy-link',
    });
    const termsLink = renderer!.root.findByProps({
      testID: 'login-terms-policy-link',
    });
    const deleteLink = renderer!.root.findByProps({
      testID: 'login-delete-account-link',
    });

    await ReactTestRenderer.act(async () => {
      aboutLink.props.onPress();
      privacyLink.props.onPress();
      termsLink.props.onPress();
      deleteLink.props.onPress();
    });

    expect(navigateSpy).toHaveBeenNthCalledWith(1, routes.public.aboutUs);
    expect(navigateSpy).toHaveBeenNthCalledWith(2, routes.public.privacyPolicy);
    expect(navigateSpy).toHaveBeenNthCalledWith(3, routes.public.termsPolicy);
    expect(openUrlSpy).toHaveBeenCalledWith(PUBLIC_WEB_URLS.deleteAccount);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });
});
