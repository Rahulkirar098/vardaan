import React from 'react';
import { AccessibilityInfo, Animated, Text, TextInput } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { routes } from '../src/navigation/routes';
import * as navigationRefModule from '../src/navigation/navigationRef';
import LoginScreen from '../src/screen/auth/login';
import SplashScreen from '../src/screen/auth/splash';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

type AnimationEndCallback = Parameters<
  Animated.CompositeAnimation['start']
>[0];

const flushPromises = () =>
  new Promise<void>(resolve => setImmediate(resolve));

describe('Splash to Dummy Login flow', () => {
  let resetNavigationSpy: jest.SpyInstance;
  let reduceMotionSpy: jest.SpyInstance;
  let addEventListenerSpy: jest.SpyInstance;
  let sequenceSpy: jest.SpyInstance;
  let capturedCompletion: AnimationEndCallback | undefined;
  let stopMock: jest.Mock;
  let motionListener: ((enabled: boolean) => void) | undefined;

  beforeEach(() => {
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
    resetNavigationSpy.mockRestore();
    reduceMotionSpy.mockRestore();
    addEventListenerSpy.mockRestore();
    sequenceSpy.mockRestore();
  });

  test('navigates to Login only after final animation sequence finishes', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<SplashScreen />);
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

  test('does not navigate when animation is interrupted or unmounted', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<SplashScreen />);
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
      renderer = ReactTestRenderer.create(<SplashScreen />);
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
      renderer = ReactTestRenderer.create(<SplashScreen />);
      await flushPromises();
    });

    expect(sequenceSpy).not.toHaveBeenCalled();
    expect(resetNavigationSpy).toHaveBeenCalledTimes(1);
    expect(resetNavigationSpy).toHaveBeenCalledWith(routes.authentication.login);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('LoginScreen renders only the Login text with no auth controls', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<LoginScreen />);
    });

    const textNodes = renderer!.root.findAllByType(Text);
    expect(textNodes).toHaveLength(1);
    expect(textNodes[0].props.children).toBe('Login');

    expect(renderer!.root.findAllByType(TextInput)).toHaveLength(0);
    expect(
      renderer!.root.findAll(node => typeof node.props.onPress === 'function'),
    ).toHaveLength(0);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });
});
