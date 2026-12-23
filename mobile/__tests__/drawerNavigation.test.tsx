import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import { AppToastProvider } from '../src/components/common';
import MainDrawer, { getDrawerSectionsForRole } from '../src/navigation/drawer';
import { navigationRef } from '../src/navigation/navigationRef';
import { routes } from '../src/navigation/routes';
import { store } from '../src/redux';
import { setAuthenticated, setUnauthenticated } from '../src/redux/reducer/auth';
import { apiClient, API_ENDPOINTS } from '../src/services/api';
import { getAuthToken, saveAuthToken } from '../src/services/storage';
import { spacing } from '../src/theme';
import { PERMISSIONS } from '../src/utils';
import { __resetMockKeychain } from '../__mocks__/react-native-keychain';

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

describe('MainDrawer Navigation', () => {
  afterEach(() => {
    store.dispatch(setUnauthenticated());
    __resetMockKeychain();
    jest.restoreAllMocks();
  });

  test('renders Overview initially with left-side hamburger menu that opens the drawer and supports Sign Out', async () => {
    await saveAuthToken('drawer-jwt-token');
    store.dispatch(
      setAuthenticated({
        user: {
          id: 'u-10',
          name: 'Dr. Asha Patel',
          email: 'asha@vardaan.org',
          role: 'admin',
          hospitalName: 'Vardaan Care',
          positionName: 'Medical Officer',
        },
        accessToken: 'drawer-jwt-token',
      }),
    );

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockResolvedValue({ data: { success: true, data: null } });
    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockResolvedValueOnce({ data: { success: true, message: 'Logout successful' } });

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <Provider store={store}>
          <NavigationContainer ref={navigationRef}>
            <MainDrawer />
          </NavigationContainer>
        </Provider>,
      );
      await flushPromises();
    });

    expect(navigationRef.getCurrentRoute()?.name).toBe(routes.main.overview);

    const texts = collectTexts(renderer!);
    expect(texts).toContain('Overview');
    expect(
      texts.some(t =>
        /^Good (morning|afternoon|evening), Dr\. Asha Patel$/.test(t),
      ),
    ).toBe(true);
    expect(texts).toContain('Vardaan Care • Medical Officer');

    // Hamburger button on left side opens the drawer
    const header = renderer!.root.findByProps({
      testID: `drawer-header-${routes.main.overview}`,
    });
    expect(header.props.leftElement).toBeDefined();

    const hamburgerBtn = renderer!.root.findAll(
      node =>
        node.props?.accessibilityRole === 'button' &&
        node.props?.testID === 'drawer-hamburger-button',
    )[0];
    expect(hamburgerBtn).toBeDefined();

    await ReactTestRenderer.act(async () => {
      hamburgerBtn.props.onPress();
      await flushPromises();
    });

    const drawerTexts = collectTexts(renderer!);
    expect(drawerTexts).toContain('VARDAAN');
    expect(drawerTexts).toContain('Vardaan Care');
    expect(drawerTexts).toContain('MAIN');
    expect(drawerTexts).toContain('HOSPITAL');
    expect(drawerTexts).toContain('WORKFORCE');
    expect(drawerTexts).toContain('ACCESS');
    expect(drawerTexts).toContain('ACCOUNT');
    expect(drawerTexts).toContain('Dashboard');
    expect(drawerTexts).toContain('Dr. Asha Patel');
    expect(drawerTexts).toContain('Medical Officer');
    expect(
      renderer!.root.findByProps({
        testID: `drawer-item-${routes.main.overview}`,
      }),
    ).toBeDefined();

    const logoutItem = renderer!.root.findByProps({
      testID: 'drawer-logout-item',
    });
    await ReactTestRenderer.act(async () => {
      logoutItem.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.logout);
    expect(await getAuthToken()).toBeNull();
    expect(store.getState().auth.status).toBe('unauthenticated');

    getSpy.mockRestore();
    postSpy.mockRestore();

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('applies safe area insets to drawer scroll content across notched devices', async () => {
    store.dispatch(
      setAuthenticated({
        user: {
          id: 'u-11',
          name: 'Dr. Ravi Kumar',
          email: 'ravi@vardaan.org',
        },
        accessToken: 'drawer-jwt-token',
      }),
    );

    const metrics = {
      frame: { x: 0, y: 0, width: 402, height: 874 },
      insets: { top: 59, bottom: 34, left: 0, right: 0 },
    };

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={metrics}>
          <Provider store={store}>
            <NavigationContainer ref={navigationRef}>
              <MainDrawer />
            </NavigationContainer>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    const drawerContainer = renderer!.root.findByProps({
      testID: 'drawer-content-container',
    });
    const flattened = StyleSheet.flatten(drawerContainer.props.style);
    expect(flattened.paddingTop).toBe(59 + spacing.md);
    expect(flattened.paddingBottom).toBe(34 + spacing.md);
    expect(flattened.paddingLeft).toBe(0);

    await ReactTestRenderer.act(async () => {
      renderer?.unmount();
    });
  });

  test('filters drawer sections by role, assigned modules, and permissions like web sidebar', () => {
    const superAdminSections = getDrawerSectionsForRole('super_admin');
    expect(superAdminSections.map(s => s.title)).toEqual([
      'MAIN',
      'HOSPITAL',
      'ACCOUNT',
    ]);
    expect(superAdminSections[1].items.map(i => i.label)).toEqual([
      'Hospitals',
    ]);

    const coreOnlyEmployeeSections = getDrawerSectionsForRole(
      'employee',
      [],
      ['core'],
    );
    expect(coreOnlyEmployeeSections.map(s => s.title)).toEqual([
      'MAIN',
      'HOSPITAL',
      'ACCOUNT',
    ]);
    expect(
      coreOnlyEmployeeSections
        .find(s => s.title === 'HOSPITAL')
        ?.items.map(i => i.label),
    ).toEqual(['Hospital']);

    const hrmsEmployeeSections = getDrawerSectionsForRole(
      'employee',
      [PERMISSIONS.EMPLOYEE_VIEW],
      ['core', 'hrms'],
    );
    expect(hrmsEmployeeSections.map(s => s.title)).toEqual([
      'MAIN',
      'HOSPITAL',
      'WORKFORCE',
      'ACCOUNT',
    ]);
    expect(
      hrmsEmployeeSections
        .find(s => s.title === 'WORKFORCE')
        ?.items.map(i => i.label),
    ).toEqual([
      'Employees',
      'Attendance',
      'Leave Management',
      'Roster',
    ]);

    const restrictedEmployeeSections = getDrawerSectionsForRole(
      'employee',
      [PERMISSIONS.HOSPITAL_VIEW, PERMISSIONS.ACCESS_VIEW],
      ['core'],
    );
    expect(restrictedEmployeeSections.map(s => s.title)).toEqual([
      'MAIN',
      'HOSPITAL',
      'ACCESS',
      'ACCOUNT',
    ]);
    expect(
      restrictedEmployeeSections
        .find(s => s.title === 'HOSPITAL')
        ?.items.map(i => i.label),
    ).toEqual(['Hospital']);
  });

  test('refetches screen data when navigating back to an already-mounted drawer screen', async () => {
    await saveAuthToken('drawer-jwt-token');
    store.dispatch(
      setAuthenticated({
        user: {
          id: 'u-20',
          name: 'Priya Sharma',
          email: 'priya@vardaan.org',
          role: 'employee',
          hospitalName: 'Vardaan Care',
          positionName: 'Nurse',
          modules: ['core', 'hrms'],
        },
        accessToken: 'drawer-jwt-token',
      }),
    );

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockResolvedValue({ data: { success: true, data: null } });

    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

    try {
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <Provider store={store}>
            <AppToastProvider>
              <NavigationContainer ref={navigationRef}>
                <MainDrawer />
              </NavigationContainer>
            </AppToastProvider>
          </Provider>,
        );
        await flushPromises();
      });

      const initialOverviewCalls = getSpy.mock.calls.length;
      expect(initialOverviewCalls).toBeGreaterThan(0);

      getSpy.mockClear();

      await ReactTestRenderer.act(async () => {
        navigationRef.navigate(routes.main.attendance as never);
        await flushPromises();
      });

      const firstAttendanceCalls = [...getSpy.mock.calls];
      expect(firstAttendanceCalls.length).toBeGreaterThan(0);

      getSpy.mockClear();

      await ReactTestRenderer.act(async () => {
        navigationRef.navigate(routes.main.profile as never);
        await flushPromises();
      });

      expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.me);

      getSpy.mockClear();

      // Navigating back to already-mounted Attendance screen must refetch from server
      await ReactTestRenderer.act(async () => {
        navigationRef.navigate(routes.main.attendance as never);
        await flushPromises();
      });

      const revisitAttendanceCalls = [...getSpy.mock.calls];
      expect(revisitAttendanceCalls).toEqual(firstAttendanceCalls);

      getSpy.mockClear();

      // Navigating back to already-mounted Profile screen must also refetch from server
      await ReactTestRenderer.act(async () => {
        navigationRef.navigate(routes.main.profile as never);
        await flushPromises();
      });

      expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.me);

      getSpy.mockClear();

      await ReactTestRenderer.act(async () => {
        navigationRef.navigate(routes.main.leave as never);
        await flushPromises();
      });

      const firstLeaveCalls = [...getSpy.mock.calls];
      expect(firstLeaveCalls.length).toBeGreaterThan(0);

      getSpy.mockClear();

      await ReactTestRenderer.act(async () => {
        navigationRef.navigate(routes.main.overview as never);
        await flushPromises();
      });

      getSpy.mockClear();

      // Navigating back to already-mounted Leave screen must refetch from server
      await ReactTestRenderer.act(async () => {
        navigationRef.navigate(routes.main.leave as never);
        await flushPromises();
      });

      expect(getSpy.mock.calls).toEqual(firstLeaveCalls);
    } finally {
      getSpy.mockRestore();

      await ReactTestRenderer.act(async () => {
        renderer?.unmount();
      });
    }
  });
});
