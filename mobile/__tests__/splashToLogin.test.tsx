import React from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  StyleSheet,
  Text,
} from 'react-native';
import { AxiosError, AxiosHeaders } from 'axios';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import RootNavigator from '../src/navigation';
import { AppContainer, AppText } from '../src/components/common';
import { routes } from '../src/navigation/routes';
import * as navigationRefModule from '../src/navigation/navigationRef';
import { store } from '../src/redux';
import { setUnauthenticated } from '../src/redux/reducer/auth';
import LoginScreen from '../src/screen/auth/login';
import SplashScreen from '../src/screen/auth/splash';
import {
  API_ENDPOINTS,
  apiClient,
  resetApiAuthHandlers,
  type GetCurrentUserResponse,
} from '../src/services/api';
import { getAuthToken, saveAuthToken } from '../src/services/storage';
import { colors, fontFamily, fontWeight, typography } from '../src/theme';
import { __resetMockKeychain } from '../__mocks__/react-native-keychain';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

type AnimationEndCallback = Parameters<
  Animated.CompositeAnimation['start']
>[0];

type GlobalWithDev = typeof globalThis & { __DEV__: boolean };

const flushPromises = () =>
  new Promise<void>(resolve => setImmediate(resolve));

function renderSplashScreen() {
  return ReactTestRenderer.create(
    <Provider store={store}>
      <SplashScreen />
    </Provider>,
  );
}

describe('Splash startup navigation (DEV vs Production)', () => {
  const globalObj = globalThis as GlobalWithDev;
  const originalDev = globalObj.__DEV__;

  let resetNavigationSpy: jest.SpyInstance;
  let reduceMotionSpy: jest.SpyInstance;
  let addEventListenerSpy: jest.SpyInstance;
  let sequenceSpy: jest.SpyInstance;
  let capturedCompletion: AnimationEndCallback | undefined;
  let stopMock: jest.Mock;
  let motionListener: ((enabled: boolean) => void) | undefined;

  beforeEach(() => {
    globalObj.__DEV__ = true;
    capturedCompletion = undefined;
    stopMock = jest.fn();
    motionListener = undefined;

    resetNavigationSpy = jest
      .spyOn(navigationRefModule, 'resetNavigation')
      .mockReturnValue(true);

    reduceMotionSpy = jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(false);

    addEventListenerSpy = jest
      .spyOn(AccessibilityInfo, 'addEventListener')
      .mockImplementation((eventName, handler) => {
        if (eventName === 'reduceMotionChanged') {
          motionListener = handler as (enabled: boolean) => void;
        }
        return { remove: jest.fn() };
      });

    sequenceSpy = jest.spyOn(Animated, 'sequence').mockImplementation(() => ({
      start: jest.fn((cb?: AnimationEndCallback) => {
        capturedCompletion = cb;
      }),
      stop: stopMock,
      reset: jest.fn(),
    }));
  });

  afterEach(() => {
    globalObj.__DEV__ = originalDev;
    store.dispatch(setUnauthenticated());
    resetApiAuthHandlers();
    __resetMockKeychain();
    resetNavigationSpy.mockRestore();
    reduceMotionSpy.mockRestore();
    addEventListenerSpy.mockRestore();
    sequenceSpy.mockRestore();
    jest.restoreAllMocks();
  });

  test('renders centered VARDAAN branding, subtitle, and subtle background waves with no extra elements', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderSplashScreen();
      await flushPromises();
    });

    const screenRoot = renderer!.root.findByProps({ testID: 'splash-screen' });
    expect(StyleSheet.flatten(screenRoot.props.style)).toMatchObject({
      backgroundColor: colors.white,
    });

    const waves = renderer!.root.findByProps({
      testID: 'splash-background-waves',
    });
    expect(waves.props.accessible).toBe(false);
    expect(waves.props.pointerEvents).toBe('none');

    const container = renderer!.root.findByType(AppContainer);
    expect(container.props.backgroundColor).toBe('transparent');
    expect(container.props.paddingHorizontal).toBe('lg');
    expect(container.props.safeArea).toBe(true);
    expect(container.props.scrollable).toBe(false);

    const appTexts = renderer!.root.findAllByType(AppText);
    expect(appTexts).toHaveLength(2);
    expect(appTexts[0].props.children).toBe('VARDAAN');
    expect(appTexts[0].props.color).toBe('primary');
    expect(appTexts[0].props.weight).toBe('bold');
    expect(appTexts[1].props.children).toBe('Healthcare Workforce Management');
    expect(appTexts[1].props.variant).toBe('body');
    expect(appTexts[1].props.color).toBe('textSecondary');
    expect(appTexts[1].props.weight).toBe('regular');

    const textNodes = renderer!.root.findAllByType(Text);
    expect(textNodes).toHaveLength(2);
    expect(textNodes[0].props.children).toBe('VARDAAN');
    expect(textNodes[0].props.accessibilityRole).toBe('header');
    expect(StyleSheet.flatten(textNodes[0].props.style)).toMatchObject({
      fontFamily: fontFamily.primary,
      fontSize: typography.display.fontSize,
      fontWeight: fontWeight.bold,
      color: colors.primary,
      letterSpacing: 1.5,
      textAlign: 'center',
    });

    expect(textNodes[1].props.children).toBe(
      'Healthcare Workforce Management',
    );
    expect(StyleSheet.flatten(textNodes[1].props.style)).toMatchObject({
      fontFamily: fontFamily.primary,
      fontSize: typography.body.fontSize,
      fontWeight: fontWeight.regular,
      color: colors.textSecondary,
      textAlign: 'center',
    });

    expect(
      renderer!.root.findByProps({ testID: 'splash-brand-animated' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'splash-subtitle-animated' }),
    ).toBeDefined();

    expect(renderer!.root.findAllByType(ActivityIndicator)).toHaveLength(0);
    expect(
      renderer!.root.findAll(
        node => typeof node.props?.onPress === 'function',
      ),
    ).toHaveLength(0);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('navigates to LoginScreen in development mode only after animation completes', async () => {
    globalObj.__DEV__ = true;
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderSplashScreen();
      await flushPromises();
    });

    expect(sequenceSpy).toHaveBeenCalledTimes(1);
    expect(capturedCompletion).toBeDefined();
    expect(resetNavigationSpy).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      capturedCompletion?.({ finished: true });
    });

    expect(resetNavigationSpy).toHaveBeenCalledTimes(1);
    expect(resetNavigationSpy).toHaveBeenCalledWith(routes.authentication.login);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('navigates to Login in production mode only after animation completes', async () => {
    globalObj.__DEV__ = false;
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderSplashScreen();
      await flushPromises();
    });

    expect(resetNavigationSpy).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      capturedCompletion?.({ finished: true });
    });

    expect(resetNavigationSpy).toHaveBeenCalledTimes(1);
    expect(resetNavigationSpy).toHaveBeenCalledWith(routes.authentication.login);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('does not navigate when animation is interrupted or unmounted', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderSplashScreen();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      capturedCompletion?.({ finished: false });
    });
    expect(resetNavigationSpy).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
    expect(stopMock).toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      capturedCompletion?.({ finished: true });
    });
    expect(resetNavigationSpy).not.toHaveBeenCalled();
  });

  test('duplicate completion callbacks or reduced motion events do not navigate twice', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderSplashScreen();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      capturedCompletion?.({ finished: true });
      capturedCompletion?.({ finished: true });
      motionListener?.(true);
    });

    expect(resetNavigationSpy).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('completes transition immediately when reduce motion is enabled', async () => {
    reduceMotionSpy.mockResolvedValue(true);
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = renderSplashScreen();
      await flushPromises();
    });

    expect(sequenceSpy).not.toHaveBeenCalled();
    expect(resetNavigationSpy).toHaveBeenCalledTimes(1);
    expect(resetNavigationSpy).toHaveBeenCalledWith(routes.authentication.login);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('RootNavigator resets stack from Splash to Login without back history in DEV and production', async () => {
    resetNavigationSpy.mockRestore();

    // Development mode: Splash -> LoginScreen with empty back stack
    globalObj.__DEV__ = true;
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <RootNavigator />
        </Provider>,
      );
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      capturedCompletion?.({ finished: true });
    });

    expect(
      navigationRefModule.navigationRef.getCurrentRoute()?.name,
    ).toBe(routes.authentication.login);
    expect(navigationRefModule.navigationRef.canGoBack()).toBe(false);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });

    // Production mode: Splash -> LoginScreen with empty back stack
    globalObj.__DEV__ = false;
    capturedCompletion = undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <RootNavigator />
        </Provider>,
      );
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      capturedCompletion?.({ finished: true });
    });

    expect(
      navigationRefModule.navigationRef.getCurrentRoute()?.name,
    ).toBe(routes.authentication.login);
    expect(navigationRefModule.navigationRef.canGoBack()).toBe(false);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('LoginScreen renders VARDAAN Login UI via AuthLayout', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <LoginScreen />
        </Provider>,
      );
    });

    const texts = renderer!.root
      .findAllByType(Text)
      .map(node => node.props.children)
      .flat()
      .filter((item): item is string => typeof item === 'string');

    expect(texts).toContain('Welcome Back!');
    expect(texts).toContain('Sign in to continue to your account.');
    expect(texts).toContain('Sign In');

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('App restores saved session on startup and navigates straight to Main Overview instead of Login', async () => {
    resetNavigationSpy.mockRestore();
    await saveAuthToken('saved-session-jwt');

    const meResponse: GetCurrentUserResponse = {
      success: true,
      message: 'Current user retrieved successfully',
      data: {
        id: 'user-7',
        name: 'Dr. Meera',
        email: 'meera@vardaan.org',
        phone: null,
        role: 'employee',
        hospitalId: 'hosp-1',
        hospitalName: 'Vardaan Care',
        hospitalLocation: 'Pune',
        employeeId: 'emp-7',
        employeeCode: 'EMP-007',
        dateOfJoining: '2026-01-01T00:00:00.000Z',
        positionName: 'Senior Nurse',
        status: 'active',
        permissions: ['roster.view'],
        modules: ['core', 'hrms'],
      },
    };

    const originalAdapter = apiClient.defaults.adapter;
    const capturedRequests: Array<{ url?: string; authHeader: unknown }> = [];
    apiClient.defaults.adapter = async config => {
      capturedRequests.push({
        url: config.url,
        authHeader: config.headers?.Authorization,
      });

      if (config.url?.includes('/hrms/')) {
        return {
          data: { success: true, data: null },
          status: 200,
          statusText: 'OK',
          headers: new AxiosHeaders(),
          config,
        };
      }

      return {
        data: meResponse,
        status: 200,
        statusText: 'OK',
        headers: new AxiosHeaders(),
        config,
      };
    };

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    try {
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<App />);
        await flushPromises();
      });

      await ReactTestRenderer.act(async () => {
        capturedCompletion?.({ finished: true });
        await flushPromises();
      });

      const meRequest = capturedRequests.find(req =>
        req.url?.includes(API_ENDPOINTS.auth.me),
      );
      expect(meRequest).toBeDefined();
      expect(meRequest?.authHeader).toBe('Bearer saved-session-jwt');
      expect(store.getState().auth).toEqual({
        status: 'authenticated',
        user: meResponse.data,
        accessToken: 'saved-session-jwt',
      });
      expect(
        navigationRefModule.navigationRef.getCurrentRoute()?.name,
      ).toBe(routes.main.overview);
      expect(navigationRefModule.navigationRef.canGoBack()).toBe(false);
    } finally {
      apiClient.defaults.adapter = originalAdapter;
      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    }
  });

  test('App clears expired Keychain token on startup 401 and routes to LoginScreen', async () => {
    resetNavigationSpy.mockRestore();
    await saveAuthToken('expired-session-jwt');

    const originalAdapter = apiClient.defaults.adapter;
    apiClient.defaults.adapter = async config => {
      const headers = new AxiosHeaders();
      throw new AxiosError('Expired', 'ERR_BAD_REQUEST', config, undefined, {
        status: 401,
        statusText: 'Unauthorized',
        headers,
        config,
        data: { success: false, message: 'Invalid or expired token' },
      });
    };

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    try {
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(<App />);
        await flushPromises();
      });

      await ReactTestRenderer.act(async () => {
        capturedCompletion?.({ finished: true });
        await flushPromises();
      });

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
});
