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
import StructureScreen from '../src/screen/main/structure';
import {
  apiClient,
  API_ENDPOINTS,
  type AuthUserRole,
  type FloorRecord,
  type RoomRecord,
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

const SAMPLE_FLOORS: FloorRecord[] = [
  {
    _id: 'fl-1',
    hospitalId: 'hosp-1',
    name: 'Ground Floor',
    floorNumber: 0,
    code: 'GF',
    description: 'Reception and emergency spaces',
    status: 'active',
    roomCount: 2,
  },
  {
    _id: 'fl-2',
    hospitalId: 'hosp-1',
    name: 'First Floor',
    floorNumber: 1,
    code: 'F1',
    status: 'active',
    roomCount: 1,
  },
];

const SAMPLE_ROOMS: RoomRecord[] = [
  {
    _id: 'rm-1',
    hospitalId: 'hosp-1',
    floorId: 'fl-1',
    name: 'Emergency Bay',
    code: 'ER-01',
    description: '24x7 emergency wing',
    status: 'active',
  },
];

function dispatchStructureUser(
  role: AuthUserRole,
  permissions: readonly string[] = [],
  hospitalId?: string,
) {
  store.dispatch(
    setAuthenticated({
      user: {
        id: role === 'admin' ? 'u-admin-1' : 'u-emp-1',
        name: role === 'admin' ? 'Dr. Arjun Mehta' : 'Priya Sharma',
        email: role === 'admin' ? 'admin@vardaan.org' : 'priya@vardaan.org',
        role,
        hospitalId,
        hospitalName: 'Vardaan Care Hospital',
        positionName: role === 'admin' ? 'Hospital Admin' : 'Staff Nurse',
        modules: ['core', 'hrms'],
        permissions: [...permissions],
      },
      accessToken: 'structure-jwt-token',
    }),
  );
}

describe('StructureScreen', () => {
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

  test('resolves hospitalId when absent, renders KPIs and floors', async () => {
    dispatchStructureUser('admin', [], undefined);

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.hospital.me) {
          return {
            data: { success: true, data: { _id: 'hosp-1', name: 'Vardaan' } },
          };
        }
        if (url === API_ENDPOINTS.structure.floors('hosp-1')) {
          return { data: { success: true, data: SAMPLE_FLOORS } };
        }
        return { data: { success: true, data: null } };
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <StructureScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hospital.me);
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.structure.floors('hosp-1'));

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Hospital Structure');
    expect(texts).toContain('Total Floors');
    expect(texts).toContain('Total Rooms');
    expect(texts).toContain('Active Rooms');
    expect(texts).toContain('Ground Floor');
    expect(texts).toContain('First Floor');
    expect(texts).toContain('2 Rooms');
    expect(texts).toContain('1 Room');
  });

  test('hides floor and room mutation buttons for read-only employees', async () => {
    dispatchStructureUser('employee', [PERMISSIONS.STRUCTURE_VIEW], 'hosp-1');

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.structure.floors('hosp-1')) {
        return { data: { success: true, data: SAMPLE_FLOORS } };
      }
      if (url === API_ENDPOINTS.structure.floorById('hosp-1', 'fl-1')) {
        return { data: { success: true, data: SAMPLE_FLOORS[0] } };
      }
      if (url === API_ENDPOINTS.structure.rooms('hosp-1', 'fl-1')) {
        return { data: { success: true, data: SAMPLE_ROOMS } };
      }
      return { data: { success: true, data: null } };
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <StructureScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'structure-add-floor-button',
      }),
    ).toHaveLength(0);
    expect(
      activeRenderer!.root.findAllByProps({ testID: 'floor-edit-button-fl-1' }),
    ).toHaveLength(0);
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'floor-deactivate-button-fl-1',
      }),
    ).toHaveLength(0);

    const viewRoomsBtn = activeRenderer!.root.findAllByProps({
      testID: 'floor-view-rooms-button-fl-1',
    })[0];

    await ReactTestRenderer.act(async () => {
      viewRoomsBtn.props.onPress();
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('Emergency Bay');
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'structure-add-room-button',
      }),
    ).toHaveLength(0);
    expect(
      activeRenderer!.root.findAllByProps({ testID: 'room-edit-button-rm-1' }),
    ).toHaveLength(0);
  });

  test('creates, updates, deactivates floors and manages rooms with back navigation', async () => {
    dispatchStructureUser(
      'employee',
      [
        PERMISSIONS.STRUCTURE_VIEW,
        PERMISSIONS.STRUCTURE_CREATE,
        PERMISSIONS.STRUCTURE_UPDATE,
        PERMISSIONS.STRUCTURE_DELETE,
      ],
      'hosp-1',
    );

    let floorsState = [...SAMPLE_FLOORS];
    let roomsState = [...SAMPLE_ROOMS];

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.structure.floors('hosp-1')) {
        return { data: { success: true, data: floorsState } };
      }
      if (url === API_ENDPOINTS.structure.floorById('hosp-1', 'fl-1')) {
        return { data: { success: true, data: floorsState[0] } };
      }
      if (url === API_ENDPOINTS.structure.rooms('hosp-1', 'fl-1')) {
        return { data: { success: true, data: roomsState } };
      }
      return { data: { success: true, data: null } };
    });

    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockImplementation(async (url, payload: any) => {
        if (url === API_ENDPOINTS.structure.floors('hosp-1')) {
          const created: FloorRecord = {
            _id: 'fl-3',
            hospitalId: 'hosp-1',
            name: payload.name,
            floorNumber: payload.floorNumber,
            code: payload.code,
            description: payload.description,
            status: 'active',
            roomCount: 0,
          };
          floorsState = [...floorsState, created];
          return { data: { success: true, data: created } };
        }
        const createdRoom: RoomRecord = {
          _id: 'rm-2',
          hospitalId: 'hosp-1',
          floorId: 'fl-1',
          name: payload.name,
          code: payload.code,
          description: payload.description,
          status: 'active',
        };
        roomsState = [...roomsState, createdRoom];
        return { data: { success: true, data: createdRoom } };
      });

    const patchSpy = jest.spyOn(apiClient, 'patch').mockResolvedValue({
      data: { success: true, data: SAMPLE_FLOORS[0] },
    });

    const deleteSpy = jest.spyOn(apiClient, 'delete').mockResolvedValue({
      data: { success: true, message: 'Deactivated' },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <StructureScreen />
        </Provider>,
      );
      await flushPromises();
    });

    // 1. Add Floor
    const addFloorBtn = activeRenderer!.root.findAllByProps({
      testID: 'structure-add-floor-button',
    })[0];

    await ReactTestRenderer.act(async () => {
      addFloorBtn.props.onPress();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'floor-input-name' })
        .props.onChangeText('Second Floor');
      activeRenderer!.root
        .findByProps({ testID: 'floor-input-number' })
        .props.onChangeText('2');
      activeRenderer!.root
        .findByProps({ testID: 'floor-input-code' })
        .props.onChangeText('F2');
      await flushPromises();
    });

    const submitFloorBtn = activeRenderer!.root.findAllByProps({
      testID: 'floor-form-submit',
    })[0];

    await ReactTestRenderer.act(async () => {
      submitFloorBtn.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.structure.floors('hosp-1'),
      {
        name: 'Second Floor',
        floorNumber: 2,
        code: 'F2',
        description: null,
      },
    );
    expect(collectTexts(activeRenderer!)).toContain('Second Floor');

    // 2. Drill down into Rooms view
    const viewRoomsBtn = activeRenderer!.root.findAllByProps({
      testID: 'floor-view-rooms-button-fl-1',
    })[0];

    await ReactTestRenderer.act(async () => {
      viewRoomsBtn.props.onPress();
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('Rooms & Spaces');
    expect(collectTexts(activeRenderer!)).toContain('Emergency Bay');

    // 3. Add Room
    const addRoomBtn = activeRenderer!.root.findAllByProps({
      testID: 'structure-add-room-button',
    })[0];

    await ReactTestRenderer.act(async () => {
      addRoomBtn.props.onPress();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'room-input-name' })
        .props.onChangeText('ICU Ward');
      activeRenderer!.root
        .findByProps({ testID: 'room-input-code' })
        .props.onChangeText('ICU-01');
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findAllByProps({ testID: 'room-form-submit' })[0]
        .props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.structure.rooms('hosp-1', 'fl-1'),
      {
        name: 'ICU Ward',
        code: 'ICU-01',
        description: null,
      },
    );
    expect(collectTexts(activeRenderer!)).toContain('ICU Ward');

    // 4. Edit Room
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findAllByProps({ testID: 'room-edit-button-rm-1' })[0]
        .props.onPress();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'room-input-name' })
        .props.onChangeText('Emergency Triage');
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findAllByProps({ testID: 'room-form-submit' })[0]
        .props.onPress();
      await flushPromises();
    });

    expect(patchSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.structure.roomById('hosp-1', 'fl-1', 'rm-1'),
      expect.objectContaining({ name: 'Emergency Triage' }),
    );

    // 5. Deactivate Room
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findAllByProps({ testID: 'room-deactivate-button-rm-1' })[0]
        .props.onPress();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findAllByProps({ testID: 'structure-deactivate-confirm' })[0]
        .props.onPress();
      await flushPromises();
    });

    expect(deleteSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.structure.roomById('hosp-1', 'fl-1', 'rm-1'),
    );

    // 6. Back to Structure
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findAllByProps({ testID: 'structure-back-button' })[0]
        .props.onPress();
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('Hospital Floors');
  });

  test('tapping Hospital Structure in MainDrawer navigates to StructureScreen', async () => {
    await saveAuthToken('drawer-structure-token');
    dispatchStructureUser('employee', [PERMISSIONS.STRUCTURE_VIEW], 'hosp-1');

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.structure.floors('hosp-1')) {
          return { data: { success: true, data: SAMPLE_FLOORS } };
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
      testID: `drawer-item-${routes.main.structure}`,
    });

    await ReactTestRenderer.act(async () => {
      drawerItem.props.onPress();
      await flushPromises();
    });

    expect(navigationRef.getCurrentRoute()?.name).toBe(routes.main.structure);
    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.structure.floors('hosp-1'),
    );
    expect(collectTexts(activeRenderer!)).toContain('Ground Floor');
  });

  test('filters floors by search query and status filter', async () => {
    jest.useFakeTimers({ doNotFake: ['setImmediate', 'nextTick'] });
    dispatchStructureUser('employee', [PERMISSIONS.STRUCTURE_VIEW], 'hosp-1');

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.structure.floors('hosp-1')) {
        return { data: { success: true, data: SAMPLE_FLOORS } };
      }
      return { data: { success: true, data: [] } };
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <StructureScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('Ground Floor');
    expect(collectTexts(activeRenderer!)).toContain('First Floor');

    const floorSearch = activeRenderer!.root.findByProps({
      testID: 'structure-floors-search-input',
    });
    await ReactTestRenderer.act(async () => {
      floorSearch.props.onChangeText('First');
      jest.advanceTimersByTime(250);
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).not.toContain('Ground Floor');
    expect(collectTexts(activeRenderer!)).toContain('First Floor');

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'structure-floors-status-filter' })
        .props.onChange('inactive');
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('No matching floors found');
    jest.useRealTimers();
  });
});
