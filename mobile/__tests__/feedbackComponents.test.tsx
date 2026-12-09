import React from 'react';
import {
  ActivityIndicator,
  AccessibilityInfo,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import {
  AppAlert,
  AppBadge,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoader,
  AppProgress,
  AppSkeleton,
  AppToast,
  AppToastProvider,
  useToast,
  type AppAlertVariant,
  type AppBadgeVariant,
  type AppToastType,
} from '../src/components/common';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

describe('AppLoader', () => {
  test('renders small, medium, and large sizes with optional message and fullScreen mode', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppLoader size="small" message="Loading small" testID="loader-sm" />,
      );
    });
    expect(
      renderer!.root.findByType(ActivityIndicator).props.size,
    ).toBe('small');
    expect(renderer!.root.findByType(Text).props.children).toBe(
      'Loading small',
    );

    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppLoader size="medium" message="Loading medium" testID="loader-md" />,
      );
    });
    expect(renderer!.root.findByType(ActivityIndicator).props.size).toBe(28);

    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppLoader size="large" fullScreen message="Loading screen" testID="loader-lg" />,
      );
    });
    expect(
      renderer!.root.findByType(ActivityIndicator).props.size,
    ).toBe('large');
    const rootStyle = StyleSheet.flatten(
      renderer!.root.findByProps({ testID: 'loader-lg' }).findByType(View).props
        .style,
    );
    expect(rootStyle.flex).toBe(1);
    expect(rootStyle.justifyContent).toBe('center');
  });
});

describe('AppSkeleton', () => {
  test('supports rectangular, circular, dimensions, and repeated rows', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <View>
          <AppSkeleton
            variant="rectangular"
            width={180}
            height={20}
            borderRadius={6}
            testID="sk-rect"
          />
          <AppSkeleton variant="circular" width={48} testID="sk-circle" />
          <AppSkeleton count={3} height={12} testID="sk-multi" />
        </View>,
      );
    });

    const rectStyle = StyleSheet.flatten(
      renderer!.root.findByProps({ testID: 'sk-rect' }).findByType(View).props
        .style,
    );
    expect(rectStyle.width).toBe(180);
    expect(rectStyle.height).toBe(20);
    expect(rectStyle.borderRadius).toBe(6);

    const circleStyle = StyleSheet.flatten(
      renderer!.root.findByProps({ testID: 'sk-circle' }).findByType(View).props
        .style,
    );
    expect(circleStyle.width).toBe(48);
    expect(circleStyle.height).toBe(48);

    expect(
      renderer!.root.findByProps({ testID: 'sk-multi-row-0' }),
    ).toBeDefined();
    expect(
      renderer!.root.findByProps({ testID: 'sk-multi-row-2' }),
    ).toBeDefined();
  });
});

describe('AppEmptyState', () => {
  test('displays title, description, and invokes action callback', async () => {
    const onAction = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppEmptyState
          title="No records found"
          description="Records will appear here when available."
          actionLabel="Refresh"
          onAction={onAction}
          testID="empty-state"
        />,
      );
    });

    const texts = renderer!.root
      .findAllByType(Text)
      .map(node => node.props.children);
    expect(texts).toContain('No records found');
    expect(texts).toContain('Records will appear here when available.');
    expect(texts).toContain('Refresh');

    const actionButton = renderer!.root
      .findByProps({ testID: 'empty-state-action' })
      .findAll(node => node.props.accessibilityRole === 'button')[0];
    await ReactTestRenderer.act(async () => {
      actionButton.props.onPress();
    });
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe('AppErrorState', () => {
  test('renders error title/message and calls onRetry', async () => {
    const onRetry = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppErrorState
          title="Something went wrong"
          message="Please try again."
          onRetry={onRetry}
          testID="error-state"
        />,
      );
    });

    const texts = renderer!.root
      .findAllByType(Text)
      .map(node => node.props.children);
    expect(texts).toContain('Something went wrong');
    expect(texts).toContain('Please try again.');

    const retryButton = renderer!.root
      .findByProps({ testID: 'error-state-retry' })
      .findAll(node => node.props.accessibilityRole === 'button')[0];
    await ReactTestRenderer.act(async () => {
      retryButton.props.onPress();
    });
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('AppToast & AppToastProvider', () => {
  let announceSpy: jest.SpyInstance;

  beforeEach(() => {
    announceSpy = jest
      .spyOn(AccessibilityInfo, 'announceForAccessibility')
      .mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    announceSpy.mockRestore();
  });

  test('renders all toast variants and supports manual dismissal', async () => {
    const variants: AppToastType[] = ['success', 'error', 'warning', 'info'];

    for (const type of variants) {
      const onDismiss = jest.fn();
      let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppToast
            visible
            type={type}
            title={`${type} title`}
            message={`${type} message`}
            duration={0}
            onDismiss={onDismiss}
            testID={`toast-${type}`}
          />,
        );
      });

      const texts = renderer!.root
        .findAllByType(Text)
        .map(node => node.props.children);
      expect(texts).toContain(`${type} title`);
      expect(texts).toContain(`${type} message`);

      const dismissBtn = renderer!.root.findAll(
        node => node.props.testID === `toast-${type}-dismiss`,
      )[0];
      await ReactTestRenderer.act(async () => {
        dismissBtn.props.onPress();
      });
      expect(onDismiss).toHaveBeenCalledTimes(1);

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    }
  });

  test('auto-dismisses after duration and cleans up timer on unmount', async () => {
    jest.useFakeTimers();
    const onDismiss = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppToast
          visible
          type="success"
          message="Saved"
          duration={2000}
          onDismiss={onDismiss}
          testID="auto-toast"
        />,
      );
    });

    expect(announceSpy).toHaveBeenCalledWith('Saved');
    expect(onDismiss).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(2000);
    });
    expect(onDismiss).toHaveBeenCalledTimes(1);

    // Unmount before timer expires should cancel timer cleanly
    const onDismissUnmounted = jest.fn();
    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppToast
          visible
          type="info"
          message="Second"
          duration={2000}
          onDismiss={onDismissUnmounted}
          testID="auto-toast"
        />,
      );
    });
    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(2500);
    });
    expect(onDismissUnmounted).not.toHaveBeenCalled();
  });

  test('AppToastProvider shows and hides toast via useToast', async () => {
    jest.useFakeTimers();
    let toastApi: ReturnType<typeof useToast> | undefined;

    function Trigger() {
      toastApi = useToast();
      return null;
    }

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <AppToastProvider>
            <Trigger />
          </AppToastProvider>
        </SafeAreaProvider>,
      );
    });

    await ReactTestRenderer.act(async () => {
      toastApi?.showToast({
        type: 'warning',
        title: 'Offline',
        message: 'Check network connection',
        duration: 3000,
      });
    });

    expect(
      renderer!.root
        .findAllByType(Text)
        .map(node => node.props.children),
    ).toContain('Check network connection');

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(3000);
    });
    expect(renderer!.root.findAllByType(AppToast)).toHaveLength(0);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });
});

describe('AppBadge', () => {
  test('renders all variants and optional dot indicator', async () => {
    const variants: AppBadgeVariant[] = [
      'success',
      'error',
      'warning',
      'info',
      'neutral',
    ];

    for (const variant of variants) {
      let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <AppBadge
            label={variant}
            variant={variant}
            showDot
            testID={`badge-${variant}`}
          />,
        );
      });

      expect(renderer!.root.findByType(Text).props.children).toBe(variant);
      expect(
        renderer!.root.findByProps({ testID: `badge-${variant}-dot` }),
      ).toBeDefined();
    }
  });
});

describe('AppProgress', () => {
  test('renders determinate progress, clamps out-of-range values, and supports indeterminate mode', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppProgress value={65} showPercentage label="Sync" testID="prog" />,
      );
    });

    const getProgressBar = () =>
      renderer!.root.findAll(
        node =>
          node.props.testID === 'prog' &&
          node.props.accessibilityRole === 'progressbar',
      )[0];

    expect(getProgressBar().props.accessibilityValue).toEqual({
      min: 0,
      max: 100,
      now: 65,
    });
    expect(
      StyleSheet.flatten(
        renderer!.root.findByProps({ testID: 'prog-fill' }).props.style,
      ).width,
    ).toBe('65%');
    expect(
      renderer!.root
        .findAllByType(Text)
        .map(node => node.props.children),
    ).toContain('65%');

    // Clamp below 0
    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppProgress value={-25} showPercentage testID="prog" />,
      );
    });
    expect(getProgressBar().props.accessibilityValue.now).toBe(0);
    expect(
      StyleSheet.flatten(
        renderer!.root.findByProps({ testID: 'prog-fill' }).props.style,
      ).width,
    ).toBe('0%');

    // Clamp above 100
    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppProgress value={145} showPercentage testID="prog" />,
      );
    });
    expect(getProgressBar().props.accessibilityValue.now).toBe(100);
    expect(
      StyleSheet.flatten(
        renderer!.root.findByProps({ testID: 'prog-fill' }).props.style,
      ).width,
    ).toBe('100%');

    // Indeterminate mode
    await ReactTestRenderer.act(async () => {
      renderer!.update(<AppProgress indeterminate testID="prog" />);
    });
    expect(getProgressBar().props.accessibilityValue).toBeUndefined();
    expect(
      renderer!.root.findByProps({ testID: 'prog-indeterminate-bar' }),
    ).toBeDefined();

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });
});

describe('AppAlert', () => {
  test('renders inline variants without icons by default, supports optional icon/title/dismiss, and hides when message is empty', async () => {
    const onDismiss = jest.fn();
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <AppAlert message={null} testID="empty-alert" variant="error" />,
      );
    });
    expect(renderer!.toJSON()).toBeNull();

    const variants: AppAlertVariant[] = ['error', 'success', 'warning', 'info'];
    for (const variant of variants) {
      await ReactTestRenderer.act(async () => {
        renderer!.update(
          <AppAlert
            message={`Alert ${variant}`}
            testID={`alert-${variant}`}
            variant={variant}
          />,
        );
      });

      const alertNode = renderer!.root.findAll(
        node =>
          node.props?.testID === `alert-${variant}` &&
          node.props?.accessibilityRole === 'alert',
      )[0];
      expect(alertNode).toBeDefined();
      expect(renderer!.root.findAllByType(AppIcon)).toHaveLength(0);
    }

    await ReactTestRenderer.act(async () => {
      renderer!.update(
        <AppAlert
          message="Action required"
          onDismiss={onDismiss}
          showIcon
          testID="alert-full"
          title="Heads up"
          variant="warning"
        />,
      );
    });

    expect(renderer!.root.findAllByType(AppIcon)).toHaveLength(2);
    const dismissBtn = renderer!.root.findByProps({
      testID: 'alert-full-dismiss',
    });
    await ReactTestRenderer.act(async () => {
      dismissBtn.props.onPress();
    });
    expect(onDismiss).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });
});
