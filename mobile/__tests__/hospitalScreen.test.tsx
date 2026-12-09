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
import HospitalScreen from '../src/screen/main/hospital';
import { store } from '../src/redux';
import { setAuthenticated, setUnauthenticated } from '../src/redux/reducer/auth';
import {
  apiClient,
  API_ENDPOINTS,
  type AuthUserRole,
  type HospitalRecord,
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

const SAMPLE_HOSPITAL: HospitalRecord = {
  _id: 'hosp-1',
  name: 'Vardaan Care Hospital',
  code: 'VCH-01',
  registrationNumber: 'REG-2026-99',
  timezone: 'Asia/Kolkata',
  status: 'active',
  contact: {
    phone: '+91 98765 43210',
    email: 'care@vardaan.org',
    website: 'https://vardaan.org',
  },
  address: {
    addressLine1: '12 Health Avenue',
    addressLine2: 'Medical Enclave',
    city: 'Jaipur',
    state: 'Rajasthan',
    country: 'India',
    pincode: '302001',
  },
};

function dispatchHospitalUser(
  role: AuthUserRole,
  permissions: readonly string[] = [],
  modules: readonly string[] = ['core'],
) {
  store.dispatch(
    setAuthenticated({
      user: {
        id: role === 'admin' ? 'u-admin-1' : 'u-emp-1',
        name: role === 'admin' ? 'Dr. Arjun Mehta' : 'Priya Sharma',
        email: role === 'admin' ? 'admin@vardaan.org' : 'priya@vardaan.org',
        role,
        hospitalName: 'Old Hospital Name',
        positionName: role === 'admin' ? 'Hospital Admin' : 'Staff Nurse',
        modules: [...modules],
        permissions: [...permissions],
      },
      accessToken: 'hospital-jwt-token',
    }),
  );
}

describe('HospitalScreen', () => {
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

  test('admin loads overview KPIs, sees Edit Hospital, updates via PATCH /hospitals/:id, and syncs hospitalName', async () => {
    dispatchHospitalUser('admin', [
      PERMISSIONS.HOSPITAL_VIEW,
      PERMISSIONS.HOSPITAL_UPDATE,
    ]);

    const updatedHospital: HospitalRecord = {
      ...SAMPLE_HOSPITAL,
      name: 'Vardaan Superspeciality Hospital',
    };

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            hospital: SAMPLE_HOSPITAL,
            stats: {
              totalEmployees: 42,
              activeEmployees: 38,
            },
          },
        },
      })
      .mockResolvedValue({
        data: {
          success: true,
          data: {
            hospital: updatedHospital,
            stats: {
              totalEmployees: 42,
              activeEmployees: 38,
            },
          },
        },
      });

    const patchSpy = jest.spyOn(apiClient, 'patch').mockResolvedValue({
      data: {
        success: true,
        message: 'Hospital profile updated successfully.',
        data: updatedHospital,
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <HospitalScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hospital.overview);
    expect(getSpy).not.toHaveBeenCalledWith(API_ENDPOINTS.hospital.me);

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Hospital Profile');
    expect(texts).toContain('Workforce');
    expect(texts).toContain('Vardaan Care Hospital');
    expect(texts).toContain('VCH-01');
    expect(texts).toContain('India — Asia/Kolkata');
    expect(texts).toContain('Jaipur, Rajasthan');
    expect(store.getState().auth.user?.hospitalName).toBe(
      'Vardaan Care Hospital',
    );

    const editButton = activeRenderer!.root.findByProps({
      testID: 'hospital-edit-button',
    });

    await ReactTestRenderer.act(async () => {
      editButton.props.onPress();
      await flushPromises();
    });

    const editModal = activeRenderer!.root.findByProps({
      testID: 'hospital-edit-modal',
    });
    expect(editModal.props.visible).toBe(true);

    const nameInput = activeRenderer!.root.findByProps({
      testID: 'hospital-input-name',
    });
    await ReactTestRenderer.act(async () => {
      nameInput.props.onChangeText('Vardaan Superspeciality Hospital');
      await flushPromises();
    });

    const submitButton = activeRenderer!.root.findByProps({
      testID: 'hospital-edit-submit',
    });
    await ReactTestRenderer.act(async () => {
      submitButton.props.onPress();
      await flushPromises();
    });

    expect(patchSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hospital.byId('hosp-1'),
      expect.objectContaining({
        name: 'Vardaan Superspeciality Hospital',
        code: 'VCH-01',
        timezone: 'Asia/Kolkata',
      }),
    );

    const postSaveTexts = collectTexts(activeRenderer!);
    expect(postSaveTexts).toContain('Hospital profile updated successfully.');
    expect(postSaveTexts).toContain('Vardaan Superspeciality Hospital');
    expect(store.getState().auth.user?.hospitalName).toBe(
      'Vardaan Superspeciality Hospital',
    );

    const updatedEditModal = activeRenderer!.root.findByProps({
      testID: 'hospital-edit-modal',
    });
    expect(updatedEditModal.props.visible).toBe(false);
  });

  test('admin with no hospital sees setup empty state and can create hospital via POST /hospitals', async () => {
    dispatchHospitalUser('admin', [
      PERMISSIONS.HOSPITAL_VIEW,
      PERMISSIONS.HOSPITAL_UPDATE,
    ]);

    const createdHospital: HospitalRecord = {
      ...SAMPLE_HOSPITAL,
      _id: 'hosp-created-1',
      name: 'Apex Heart Center',
      code: 'AHC-01',
    };

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            hospital: null,
            stats: { totalEmployees: 0 },
          },
        },
      })
      .mockResolvedValue({
        data: {
          success: true,
          data: {
            hospital: createdHospital,
            stats: { totalEmployees: 1 },
          },
        },
      });

    const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValue({
      data: {
        success: true,
        message: 'Hospital created successfully.',
        data: createdHospital,
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <HospitalScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hospital.overview);

    const emptyTexts = collectTexts(activeRenderer!);
    expect(emptyTexts).toContain('Set up your hospital');
    expect(emptyTexts).toContain('Create Hospital');

    const createAction = activeRenderer!.root.findByProps({
      testID: 'hospital-empty-state-action',
    });
    await ReactTestRenderer.act(async () => {
      createAction.props.onPress();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'hospital-input-name' })
        .props.onChangeText('Apex Heart Center');
      activeRenderer!.root
        .findByProps({ testID: 'hospital-input-code' })
        .props.onChangeText('AHC-01');
      activeRenderer!.root
        .findByProps({ testID: 'hospital-input-city' })
        .props.onChangeText('Jaipur');
      activeRenderer!.root
        .findByProps({ testID: 'hospital-input-state' })
        .props.onChangeText('Rajasthan');
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'hospital-create-submit' })
        .props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hospital.base,
      expect.objectContaining({
        name: 'Apex Heart Center',
        code: 'AHC-01',
        timezone: 'Asia/Kolkata',
        address: expect.objectContaining({
          city: 'Jaipur',
          state: 'Rajasthan',
        }),
      }),
    );

    const afterTexts = collectTexts(activeRenderer!);
    expect(afterTexts).toContain('Hospital created successfully.');
    expect(afterTexts).toContain('Apex Heart Center');
    expect(store.getState().auth.user?.hospitalName).toBe('Apex Heart Center');
  });

  test('normal employee calls GET /hospitals/me only and sees hospital details in read-only mode', async () => {
    dispatchHospitalUser('employee', [PERMISSIONS.HOSPITAL_VIEW]);

    const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: {
        success: true,
        data: SAMPLE_HOSPITAL,
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <HospitalScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hospital.me);
    expect(getSpy).not.toHaveBeenCalledWith(API_ENDPOINTS.hospital.overview);

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Hospital Profile');
    expect(texts).toContain('View your hospital profile and information.');
    expect(texts).toContain('Vardaan Care Hospital');
    expect(texts).not.toContain('Workforce');
    expect(texts).not.toContain('Edit Hospital');

    expect(
      activeRenderer!.root.findAllByProps({ testID: 'hospital-edit-button' }),
    ).toHaveLength(0);
    expect(
      activeRenderer!.root.findAllByProps({ testID: 'hospital-kpi-grid' }),
    ).toHaveLength(0);
  });

  test('renders AppErrorState when hospital fetch fails and retries on press', async () => {
    dispatchHospitalUser('employee', [PERMISSIONS.HOSPITAL_VIEW]);

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockRejectedValueOnce({
        response: { status: 500, data: { message: 'Server unavailable' } },
      })
      .mockResolvedValueOnce({
        data: { success: true, data: SAMPLE_HOSPITAL },
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <HospitalScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findAllByProps({ testID: 'hospital-error-state' })
        .length,
    ).toBeGreaterThan(0);

    const retryButton = activeRenderer!.root.findByProps({
      testID: 'hospital-error-state-retry',
    });

    await ReactTestRenderer.act(async () => {
      retryButton.props.onPress();
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledTimes(2);
    expect(collectTexts(activeRenderer!)).toContain('Vardaan Care Hospital');
  });

  test('tapping Hospital in MainDrawer navigates to HospitalScreen', async () => {
    await saveAuthToken('drawer-hospital-token');
    dispatchHospitalUser('employee', [PERMISSIONS.HOSPITAL_VIEW]);

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.hospital.me) {
          return { data: { success: true, data: SAMPLE_HOSPITAL } };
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

    const hospitalDrawerItem = activeRenderer!.root.findByProps({
      testID: `drawer-item-${routes.main.hospital}`,
    });

    await ReactTestRenderer.act(async () => {
      hospitalDrawerItem.props.onPress();
      await flushPromises();
    });

    expect(navigationRef.getCurrentRoute()?.name).toBe(routes.main.hospital);
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hospital.me);
    expect(collectTexts(activeRenderer!)).toContain('Vardaan Care Hospital');
  });
});
