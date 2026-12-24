import React from 'react';
import { Linking, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import * as navigationRefModule from '../src/navigation/navigationRef';
import { routes } from '../src/navigation/routes';
import { store } from '../src/redux';
import { setAuthenticated, setUnauthenticated } from '../src/redux/reducer/auth';
import {
  AboutUsScreen,
  PrivacyPolicyScreen,
  TermsPolicyScreen,
} from '../src/screen/auth';
import { PUBLIC_WEB_URLS } from '../src/services/api';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const safeMetrics = {
  frame: { x: 0, y: 0, width: 402, height: 874 },
  insets: { top: 47, bottom: 34, left: 0, right: 0 },
};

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

describe('About Us, Privacy Policy & Terms Screens', () => {
  let activeRenderer: ReactTestRenderer.ReactTestRenderer | undefined;

  afterEach(async () => {
    if (activeRenderer) {
      const target = activeRenderer;
      activeRenderer = undefined;
      await ReactTestRenderer.act(async () => {
        target.unmount();
      });
    }
    store.dispatch(setUnauthenticated());
    jest.restoreAllMocks();
  });

  test('renders AboutUsScreen with mission highlights, CTA, and back/footer navigation', async () => {
    const navigateSpy = jest
      .spyOn(navigationRefModule, 'navigate')
      .mockReturnValue(true);
    const goBackSpy = jest
      .spyOn(navigationRefModule, 'goBackOrHome')
      .mockReturnValue(true);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={safeMetrics}>
          <Provider store={store}>
            <AboutUsScreen />
          </Provider>
        </SafeAreaProvider>,
      );
    });

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('About Us');
    expect(texts).toContain('1. Who We Are');
    expect(texts).toContain('support@krince.in');

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'about-us-privacy-cta' })
        .props.onPress();
      activeRenderer!.root
        .findByProps({ testID: 'about-footer-terms-link' })
        .props.onPress();
      activeRenderer!.root
        .findByProps({ testID: 'about-us-screen-header-back-button' })
        .props.onPress();
    });

    expect(navigateSpy).toHaveBeenNthCalledWith(1, routes.public.privacyPolicy);
    expect(navigateSpy).toHaveBeenNthCalledWith(2, routes.public.termsPolicy);
    expect(goBackSpy).toHaveBeenCalledWith(false);
  });

  test('renders PrivacyPolicyScreen with data practices, delete CTA, and footer navigation', async () => {
    const openUrlSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue();
    const navigateSpy = jest
      .spyOn(navigationRefModule, 'navigate')
      .mockReturnValue(true);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={safeMetrics}>
          <Provider store={store}>
            <PrivacyPolicyScreen />
          </Provider>
        </SafeAreaProvider>,
      );
    });

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Privacy Policy');
    expect(texts).toContain('1. Information We Collect');
    expect(texts).toContain("5. Children's Privacy");

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'privacy-delete-account-cta' })
        .props.onPress();
      activeRenderer!.root
        .findByProps({ testID: 'privacy-footer-about-link' })
        .props.onPress();
    });

    expect(openUrlSpy).toHaveBeenCalledWith(PUBLIC_WEB_URLS.deleteAccount);
    expect(navigateSpy).toHaveBeenCalledWith(routes.public.aboutUs);
  });

  test('renders TermsPolicyScreen and navigates back to authenticated root when signed in', async () => {
    store.dispatch(
      setAuthenticated({
        user: {
          id: 'u-terms-1',
          name: 'Dr. Asha Patel',
          email: 'asha@vardaan.org',
          role: 'employee',
          hospitalName: 'Vardaan Care',
          modules: ['core', 'hrms'],
          permissions: [],
        },
        accessToken: 'jwt-token',
      }),
    );

    const navigateSpy = jest
      .spyOn(navigationRefModule, 'navigate')
      .mockReturnValue(true);
    const goBackSpy = jest
      .spyOn(navigationRefModule, 'goBackOrHome')
      .mockReturnValue(true);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={safeMetrics}>
          <Provider store={store}>
            <TermsPolicyScreen />
          </Provider>
        </SafeAreaProvider>,
      );
    });

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Terms & Policies');
    expect(texts).toContain('1. Platform Scope & Authorized Access');
    expect(texts).toContain('3. Acceptable Use & Operational Integrity');

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'terms-privacy-cta' })
        .props.onPress();
      activeRenderer!.root
        .findByProps({ testID: 'terms-policy-screen-header-back-button' })
        .props.onPress();
    });

    expect(navigateSpy).toHaveBeenCalledWith(routes.public.privacyPolicy);
    expect(goBackSpy).toHaveBeenCalledWith(true);
  });
});
