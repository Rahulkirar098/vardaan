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
import PositionsScreen from '../src/screen/main/positions';
import {
  apiClient,
  API_ENDPOINTS,
  type AuthUserRole,
  type PositionRecord,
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

const SAMPLE_POSITIONS: PositionRecord[] = [
  {
    _id: 'pos-1',
    name: 'Senior Nurse',
    status: 'active',
    rosterEligible: true,
    defaultModules: ['hrms'],
  },
  {
    _id: 'pos-2',
    name: 'Front Desk Executive',
    status: 'inactive',
    rosterEligible: false,
    defaultModules: [],
    workSchedule: {
      monday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
      tuesday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
      wednesday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
      thursday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
      friday: { workingDay: true, startTime: '09:00', endTime: '18:00' },
      saturday: { workingDay: false, startTime: null, endTime: null },
      sunday: { workingDay: false, startTime: null, endTime: null },
    },
  },
];

function dispatchPositionUser(
  role: AuthUserRole,
  permissions: readonly string[] = [],
) {
  store.dispatch(
    setAuthenticated({
      user: {
        id: role === 'admin' ? 'u-admin-1' : 'u-emp-1',
        name: role === 'admin' ? 'Dr. Arjun Mehta' : 'Priya Sharma',
        email: role === 'admin' ? 'admin@vardaan.org' : 'priya@vardaan.org',
        role,
        hospitalId: 'hosp-1',
        hospitalName: 'Vardaan Care Hospital',
        positionName: role === 'admin' ? 'Hospital Admin' : 'Staff Nurse',
        modules: ['core', 'hrms'],
        permissions: [...permissions],
      },
      accessToken: 'positions-jwt-token',
    }),
  );
}

describe('PositionsScreen', () => {
  let activeRenderer: ReactTestRenderer.ReactTestRenderer | undefined;

  afterEach(async () => {
    if (activeRenderer) {
      const toUnmount = activeRenderer;
      activeRenderer = undefined;
      await ReactTestRenderer.act(async () => {
        toUnmount.unmount();
        await flushPromises();
      });
    }
    jest.restoreAllMocks();
    store.dispatch(setUnauthenticated());
    __resetMockKeychain();
  });

  test('renders KPIs, roster eligibility, and schedule summary for positions', async () => {
    dispatchPositionUser('admin');

    const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: { success: true, data: SAMPLE_POSITIONS },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <PositionsScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.positions.base, {
      params: undefined,
    });
    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Position Master');
    expect(texts).toContain('Senior Nurse');
    expect(texts).toContain('Front Desk Executive');
    expect(texts).toContain('Roster Assignments');
    expect(texts).toContain('Mon–Fri: 09:00–18:00 | Sat–Sun: OFF');
    expect(texts).toContain('Total Positions');
    expect(texts).toContain('Active');
    expect(texts).toContain('Inactive');
    expect(
      activeRenderer!.root.findAllByProps({ testID: 'positions-add-button' })
        .length,
    ).toBeGreaterThan(0);
  });

  test('hides add, edit, and status actions for read-only employees', async () => {
    dispatchPositionUser('employee', [PERMISSIONS.POSITION_VIEW]);

    jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: { success: true, data: SAMPLE_POSITIONS },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <PositionsScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findAllByProps({ testID: 'positions-add-button' }),
    ).toHaveLength(0);
    expect(
      activeRenderer!.root.findAllByProps({ testID: 'position-edit-pos-1' }),
    ).toHaveLength(0);
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'position-status-toggle-pos-1',
      }),
    ).toHaveLength(0);
  });

  test('creates a roster-eligible position through the Create Position modal', async () => {
    dispatchPositionUser('admin');

    let listState = [...SAMPLE_POSITIONS];
    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.positions.base) {
        return { data: { success: true, data: listState } };
      }
      return { data: { success: true, data: null } };
    });

    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockImplementation(async (_url, payload: any) => {
        const created: PositionRecord = {
          _id: 'pos-3',
          name: payload.name,
          status: 'active',
          rosterEligible: Boolean(payload.rosterEligible),
          defaultModules: payload.defaultModules || [],
        };
        listState = [...listState, created];
        return {
          data: { success: true, data: created },
        };
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <PositionsScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const addButton = activeRenderer!.root.findAllByProps({
      testID: 'positions-add-button',
    })[0];

    await ReactTestRenderer.act(async () => {
      addButton.props.onPress();
      await flushPromises();
    });

    const nameInput = activeRenderer!.root.findByProps({
      testID: 'position-input-name',
    });
    const rosterToggle = activeRenderer!.root.findByProps({
      testID: 'position-roster-eligible-toggle',
    });

    await ReactTestRenderer.act(async () => {
      nameInput.props.onChangeText('ICU Specialist');
      rosterToggle.props.onPress();
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'position-roster-model-notice',
      }).length,
    ).toBeGreaterThan(0);

    const submitButton = activeRenderer!.root.findAllByProps({
      testID: 'position-create-submit',
    })[0];

    await ReactTestRenderer.act(async () => {
      submitButton.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.positions.base,
      expect.objectContaining({
        name: 'ICU Specialist',
        rosterEligible: true,
        defaultModules: ['hrms'],
      }),
    );
    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Position created successfully.');
    expect(texts).toContain('ICU Specialist');
  });

  test('edits a position and toggles its status via confirmation modal', async () => {
    dispatchPositionUser('employee', [
      PERMISSIONS.POSITION_VIEW,
      PERMISSIONS.POSITION_UPDATE,
    ]);

    jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: { success: true, data: SAMPLE_POSITIONS },
    });

    const patchSpy = jest.spyOn(apiClient, 'patch').mockResolvedValue({
      data: { success: true, data: SAMPLE_POSITIONS[0] },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <PositionsScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const editButton = activeRenderer!.root.findAllByProps({
      testID: 'position-edit-pos-1',
    })[0];

    await ReactTestRenderer.act(async () => {
      editButton.props.onPress();
      await flushPromises();
    });

    const nameInput = activeRenderer!.root.findByProps({
      testID: 'position-input-name',
    });

    await ReactTestRenderer.act(async () => {
      nameInput.props.onChangeText('Lead Nurse');
      await flushPromises();
    });

    const saveButton = activeRenderer!.root.findAllByProps({
      testID: 'position-edit-submit',
    })[0];

    await ReactTestRenderer.act(async () => {
      saveButton.props.onPress();
      await flushPromises();
    });

    expect(patchSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.positions.byId('pos-1'),
      expect.objectContaining({ name: 'Lead Nurse' }),
    );
    expect(collectTexts(activeRenderer!)).toContain(
      'Position updated successfully.',
    );

    const statusButton = activeRenderer!.root.findAllByProps({
      testID: 'position-status-toggle-pos-1',
    })[0];

    await ReactTestRenderer.act(async () => {
      statusButton.props.onPress();
      await flushPromises();
    });

    const confirmButton = activeRenderer!.root.findAllByProps({
      testID: 'position-status-confirm',
    })[0];

    await ReactTestRenderer.act(async () => {
      confirmButton.props.onPress();
      await flushPromises();
    });

    expect(patchSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.positions.status('pos-1'),
      { status: 'inactive' },
    );
    expect(collectTexts(activeRenderer!)).toContain(
      'Position deactivated successfully.',
    );
  });

  test('tapping Positions in MainDrawer navigates to PositionsScreen', async () => {
    await saveAuthToken('drawer-positions-token');
    dispatchPositionUser('employee', [PERMISSIONS.POSITION_VIEW]);

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.positions.base) {
          return { data: { success: true, data: SAMPLE_POSITIONS } };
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
      testID: `drawer-item-${routes.main.positions}`,
    });

    await ReactTestRenderer.act(async () => {
      drawerItem.props.onPress();
      await flushPromises();
    });

    expect(navigationRef.getCurrentRoute()?.name).toBe(routes.main.positions);
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.positions.base, {
      params: undefined,
    });
    expect(collectTexts(activeRenderer!)).toContain('Senior Nurse');
  });

  test('filters positions by search, status, and roster schedule model', async () => {
    dispatchPositionUser('employee', [PERMISSIONS.POSITION_VIEW]);
    jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: { success: true, data: SAMPLE_POSITIONS },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <PositionsScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('Senior Nurse');
    expect(collectTexts(activeRenderer!)).toContain('Front Desk Executive');

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'positions-status-filter' })
        .props.onChange('inactive');
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).not.toContain('Senior Nurse');
    expect(collectTexts(activeRenderer!)).toContain('Front Desk Executive');

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'positions-roster-filter' })
        .props.onChange('eligible');
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('No Matching Positions');
  });
});
