import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import { AppToastProvider } from '../src/components/common';
import MainDrawer from '../src/navigation/drawer';
import { navigationRef } from '../src/navigation/navigationRef';
import { routes } from '../src/navigation/routes';
import { store } from '../src/redux';
import {
  setAuthenticated,
  setUnauthenticated,
} from '../src/redux/reducer/auth';
import AccessManagementScreen from '../src/screen/main/accessManagement';
import {
  apiClient,
  API_ENDPOINTS,
  type AuthUserRole,
  type WorkforceAccessUser,
} from '../src/services/api';
import { saveAuthToken } from '../src/services/storage';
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

const SAMPLE_USERS: WorkforceAccessUser[] = [
  {
    id: 'user-1',
    name: 'Priya Sharma',
    email: 'priya@vardaan.org',
    role: 'employee',
    positionName: 'Senior Nurse',
    status: 'active',
    modules: ['core', 'hrms'],
    permissions: [PERMISSIONS.ROSTER_VIEW],
  },
  {
    id: 'user-2',
    name: 'Rohan Verma',
    email: 'rohan@vardaan.org',
    role: 'employee',
    positionName: 'Front Desk',
    status: 'inactive',
    modules: ['core'],
    permissions: [],
  },
];

function dispatchAccessUser(
  role: AuthUserRole,
  permissions: readonly string[] = [],
) {
  store.dispatch(
    setAuthenticated({
      user: {
        id: role === 'admin' ? 'u-admin-1' : 'u-emp-1',
        name: role === 'admin' ? 'Dr. Arjun Mehta' : 'Nishi Jha',
        email: role === 'admin' ? 'admin@vardaan.org' : 'nishi@vardaan.org',
        role,
        hospitalId: 'hosp-1',
        hospitalName: 'Vardaan Care Hospital',
        positionName: role === 'admin' ? 'Hospital Admin' : 'HR Coordinator',
        modules: ['core', 'hrms'],
        permissions: [...permissions],
      },
      accessToken: 'access-jwt-token',
    }),
  );
}

describe('AccessManagementScreen', () => {
  let activeRenderer: ReactTestRenderer.ReactTestRenderer | undefined;

  afterEach(async () => {
    if (activeRenderer) {
      await ReactTestRenderer.act(async () => {
        activeRenderer?.unmount();
      });
      activeRenderer = undefined;
    }
    store.dispatch(setUnauthenticated());
    __resetMockKeychain();
    jest.restoreAllMocks();
  });

  test('renders KPIs, supports search, and hides Manage Access button for ACCESS_VIEW-only employee', async () => {
    dispatchAccessUser('employee', [PERMISSIONS.ACCESS_VIEW]);

    jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: { success: true, data: SAMPLE_USERS },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <Provider store={store}>
            <AppToastProvider>
              <AccessManagementScreen />
            </AppToastProvider>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Workforce Accounts');
    expect(texts).toContain('Priya Sharma');
    expect(texts).toContain('Rohan Verma');
    expect(texts).toContain('1 Explicit Permission');
    expect(texts).toContain('Default Self-Service');

    expect(
      activeRenderer!.root.findAllByProps({ testID: 'manage-access-btn-user-1' }),
    ).toHaveLength(0);

    const searchInput = activeRenderer!.root.findAllByProps({
      testID: 'access-search-input',
    })[0];

    await ReactTestRenderer.act(async () => {
      searchInput.props.onChangeText('Senior Nurse');
      await flushPromises();
    });

    const filteredTexts = collectTexts(activeRenderer!);
    expect(filteredTexts).toContain('Priya Sharma');
    expect(filteredTexts).not.toContain('Rohan Verma');
  });

  test('allows ACCESS_MANAGE user to update modules and permissions via ManageAccessModal', async () => {
    dispatchAccessUser('admin', [PERMISSIONS.ACCESS_MANAGE]);

    jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: { success: true, data: SAMPLE_USERS },
    });

    const patchSpy = jest.spyOn(apiClient, 'patch').mockResolvedValue({
      data: {
        success: true,
        data: {
          ...SAMPLE_USERS[1],
          modules: ['core', 'hrms'],
          permissions: [PERMISSIONS.ROSTER_MANAGE],
        },
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <Provider store={store}>
            <AppToastProvider>
              <AccessManagementScreen />
            </AppToastProvider>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    const manageBtn = activeRenderer!.root.findAllByProps({
      testID: 'manage-access-btn-user-2',
    })[0];

    await ReactTestRenderer.act(async () => {
      manageBtn.props.onPress();
      await flushPromises();
    });

    const hrmsModule = activeRenderer!.root.findAllByProps({
      testID: 'module-option-hrms',
    })[0];
    const rosterManageOption = activeRenderer!.root.findAllByProps({
      testID: `permission-option-${PERMISSIONS.ROSTER_MANAGE}`,
    })[0];

    await ReactTestRenderer.act(async () => {
      hrmsModule.props.onPress();
      rosterManageOption.props.onPress();
      await flushPromises();
    });

    const saveBtn = activeRenderer!.root.findAllByProps({
      testID: 'manage-access-save-btn',
    })[0];

    await ReactTestRenderer.act(async () => {
      saveBtn.props.onPress();
      await flushPromises();
    });

    expect(patchSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.accessManagement.byId('user-2'),
      expect.objectContaining({
        modules: expect.arrayContaining(['core', 'hrms']),
        permissions: expect.arrayContaining([PERMISSIONS.ROSTER_MANAGE]),
      }),
    );
    expect(collectTexts(activeRenderer!)).toContain(
      'Access updated successfully for Rohan Verma',
    );
  });

  test('tapping Access Management in MainDrawer navigates to AccessManagementScreen', async () => {
    await saveAuthToken('drawer-access-token');
    dispatchAccessUser('admin', [PERMISSIONS.ACCESS_VIEW]);

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.accessManagement.users) {
          return { data: { success: true, data: SAMPLE_USERS } };
        }
        return { data: { success: true, data: null } };
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <Provider store={store}>
            <AppToastProvider>
              <NavigationContainer ref={navigationRef}>
                <MainDrawer />
              </NavigationContainer>
            </AppToastProvider>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    const drawerItem = activeRenderer!.root.findByProps({
      testID: `drawer-item-${routes.main.accessManagement}`,
    });

    await ReactTestRenderer.act(async () => {
      drawerItem.props.onPress();
      await flushPromises();
    });

    expect(navigationRef.getCurrentRoute()?.name).toBe(
      routes.main.accessManagement,
    );
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.accessManagement.users);
    expect(collectTexts(activeRenderer!)).toContain('Priya Sharma');
  });

  test('filters workforce accounts by module and status', async () => {
    dispatchAccessUser('admin', []);
    jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: { success: true, data: SAMPLE_USERS },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <AccessManagementScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('Priya Sharma');
    expect(collectTexts(activeRenderer!)).toContain('Rohan Verma');

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'access-module-filter' })
        .props.onChange('core');
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).not.toContain('Priya Sharma');
    expect(collectTexts(activeRenderer!)).toContain('Rohan Verma');

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'access-status-filter' })
        .props.onChange('active');
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain(
      'No matching workforce accounts',
    );
  });
});
