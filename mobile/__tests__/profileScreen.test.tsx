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
import { setAuthenticated, setUnauthenticated } from '../src/redux/reducer/auth';
import { ProfileScreen } from '../src/screen/main';
import {
  API_ENDPOINTS,
  apiClient,
  type CurrentUserData,
} from '../src/services/api';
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

const SAMPLE_CURRENT_USER: CurrentUserData = {
  id: 'u-20',
  name: 'Dr. Asha Patel',
  email: 'asha@vardaan.org',
  phone: '+91 98260 11223',
  aadharNumber: '123456789012',
  registrationNumber: 'RN-4510',
  address: '42 Residency Road, Indore, MP',
  role: 'employee',
  hospitalId: 'hosp-1',
  hospitalName: 'Vardaan Care',
  hospitalLocation: 'Indore, MP',
  employeeId: 'emp-20',
  employeeCode: 'VHM-204',
  dateOfJoining: '2024-03-15T00:00:00.000Z',
  positionName: 'Senior Nurse',
  status: 'active',
  permissions: ['employee.view', 'attendance.view_own', 'leave.apply'],
  modules: ['core', 'hrms'],
};

const safeMetrics = {
  frame: { x: 0, y: 0, width: 402, height: 874 },
  insets: { top: 47, bottom: 34, left: 0, right: 0 },
};

function renderProfileScreen() {
  return ReactTestRenderer.create(
    <SafeAreaProvider initialMetrics={safeMetrics}>
      <Provider store={store}>
        <AppToastProvider>
          <ProfileScreen />
        </AppToastProvider>
      </Provider>
    </SafeAreaProvider>,
  );
}

describe('ProfileScreen', () => {
  let activeRenderer: ReactTestRenderer.ReactTestRenderer | undefined;

  beforeEach(() => {
    activeRenderer = undefined;
    store.dispatch(
      setAuthenticated({
        user: {
          id: SAMPLE_CURRENT_USER.id,
          name: SAMPLE_CURRENT_USER.name,
          email: SAMPLE_CURRENT_USER.email,
          phone: SAMPLE_CURRENT_USER.phone,
          aadharNumber: SAMPLE_CURRENT_USER.aadharNumber,
          registrationNumber: SAMPLE_CURRENT_USER.registrationNumber,
          address: SAMPLE_CURRENT_USER.address,
          role: SAMPLE_CURRENT_USER.role,
          hospitalId: SAMPLE_CURRENT_USER.hospitalId,
          hospitalName: SAMPLE_CURRENT_USER.hospitalName,
          positionName: SAMPLE_CURRENT_USER.positionName,
          status: SAMPLE_CURRENT_USER.status,
          permissions: SAMPLE_CURRENT_USER.permissions,
          modules: SAMPLE_CURRENT_USER.modules,
        },
        accessToken: 'profile-jwt-token',
      }),
    );
  });

  afterEach(async () => {
    if (activeRenderer) {
      await ReactTestRenderer.act(async () => {
        activeRenderer?.unmount();
        await flushPromises();
      });
      activeRenderer = undefined;
    }
    await ReactTestRenderer.act(async () => {
      store.dispatch(setUnauthenticated());
      await flushPromises();
    });
    __resetMockKeychain();
    jest.restoreAllMocks();
  });

  test('renders hydrated profile identity, details, and accessible module chips', async () => {
    const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'Current user retrieved successfully',
        data: SAMPLE_CURRENT_USER,
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = renderProfileScreen();
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.me);

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Dr. Asha Patel');
    expect(texts).toContain('Senior Nurse');
    expect(texts).toContain('VHM-204');
    expect(texts).toContain('Vardaan Care');
    expect(texts).toContain('15 Mar 2024');
    expect(texts).toContain('Dashboard');
    expect(texts).toContain('Employees');
    expect(texts).toContain('Attendance');
    expect(texts).toContain('Leave Management');
    expect(
      activeRenderer!.root.findByProps({ testID: 'profile-field-email' }).props
        .value,
    ).toBe('asha@vardaan.org');
    expect(
      activeRenderer!.root.findByProps({ testID: 'profile-field-aadhar' }).props
        .value,
    ).toBe('123456789012');
    expect(
      activeRenderer!.root.findByProps({ testID: 'profile-field-registration' })
        .props.value,
    ).toBe('RN-4510');
    expect(
      activeRenderer!.root.findByProps({ testID: 'profile-field-address' }).props
        .value,
    ).toBe('42 Residency Road, Indore, MP');
  });

  test('validates and updates personal details via PATCH /auth/profile', async () => {
    jest.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'Current user retrieved successfully',
        data: SAMPLE_CURRENT_USER,
      },
    });
    const patchSpy = jest.spyOn(apiClient, 'patch').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'Profile updated successfully',
        data: {
          id: SAMPLE_CURRENT_USER.id,
          name: 'Dr. Asha V. Patel',
          email: SAMPLE_CURRENT_USER.email,
          phone: '+91 99999 88888',
          aadharNumber: '987654321098',
          registrationNumber: 'RN-9901',
          address: '101 AB Road, Indore, MP',
          role: SAMPLE_CURRENT_USER.role,
          status: SAMPLE_CURRENT_USER.status,
          hospitalId: SAMPLE_CURRENT_USER.hospitalId,
          permissions: SAMPLE_CURRENT_USER.permissions,
        },
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = renderProfileScreen();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'profile-edit-button' })
        .props.onPress();
      await flushPromises();
    });

    // Empty name triggers Yup validation without hitting API
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'edit-profile-name-input' })
        .props.onChangeText('   ');
      await flushPromises();
    });
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'edit-profile-save-button' })
        .props.onPress();
      await flushPromises();
    });
    expect(patchSpy).not.toHaveBeenCalled();
    expect(collectTexts(activeRenderer!)).toContain(
      'Full name cannot be empty.',
    );

    // Valid fields update profile and Redux user (and reject bad Aadhar first)
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'edit-profile-name-input' })
        .props.onChangeText('  Dr. Asha V. Patel  ');
      activeRenderer!.root
        .findByProps({ testID: 'edit-profile-phone-input' })
        .props.onChangeText(' +91 99999 88888 ');
      activeRenderer!.root
        .findByProps({ testID: 'edit-profile-aadhar-input' })
        .props.onChangeText('12345');
      await flushPromises();
    });
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'edit-profile-save-button' })
        .props.onPress();
      await flushPromises();
    });
    expect(patchSpy).not.toHaveBeenCalled();
    expect(collectTexts(activeRenderer!)).toContain(
      'Aadhar card number must be a valid 12-digit number.',
    );

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'edit-profile-aadhar-input' })
        .props.onChangeText(' 9876 5432 1098 ');
      activeRenderer!.root
        .findByProps({ testID: 'edit-profile-registration-input' })
        .props.onChangeText(' RN-9901 ');
      activeRenderer!.root
        .findByProps({ testID: 'edit-profile-address-input' })
        .props.onChangeText(' 101 AB Road, Indore, MP ');
      await flushPromises();
    });
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'edit-profile-save-button' })
        .props.onPress();
      await flushPromises();
    });

    expect(patchSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.profile, {
      name: 'Dr. Asha V. Patel',
      phone: '+91 99999 88888',
      aadharNumber: '987654321098',
      registrationNumber: 'RN-9901',
      address: '101 AB Road, Indore, MP',
    });
    expect(store.getState().auth.user?.name).toBe('Dr. Asha V. Patel');
    expect(store.getState().auth.user?.phone).toBe('+91 99999 88888');
    expect(store.getState().auth.user?.aadharNumber).toBe('987654321098');
    expect(store.getState().auth.user?.registrationNumber).toBe('RN-9901');
    expect(store.getState().auth.user?.address).toBe(
      '101 AB Road, Indore, MP',
    );
    expect(
      activeRenderer!.root.findByProps({ testID: 'profile-edit-modal' }).props
        .visible,
    ).toBe(false);
    expect(collectTexts(activeRenderer!)).toContain(
      'Profile updated successfully',
    );
  });

  test('validates and submits Change Password tab via POST /auth/change-password', async () => {
    jest.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'Current user retrieved successfully',
        data: SAMPLE_CURRENT_USER,
      },
    });
    const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'Password changed successfully',
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = renderProfileScreen();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'profile-edit-button' })
        .props.onPress();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'profile-modal-tabs-tab-password' })
        .props.onPress();
      await flushPromises();
    });

    // Mismatched confirm password blocks submission
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'change-password-current-input' })
        .props.onChangeText('OldPass@1');
      activeRenderer!.root
        .findByProps({ testID: 'change-password-new-input' })
        .props.onChangeText('NewPass@2');
      activeRenderer!.root
        .findByProps({ testID: 'change-password-confirm-input' })
        .props.onChangeText('Different@2');
      await flushPromises();
    });
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'change-password-submit-button' })
        .props.onPress();
      await flushPromises();
    });
    expect(postSpy).not.toHaveBeenCalled();
    expect(collectTexts(activeRenderer!)).toContain(
      'New password and confirm password do not match.',
    );

    // Matching password posts to change-password endpoint
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'change-password-confirm-input' })
        .props.onChangeText('NewPass@2');
      await flushPromises();
    });
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'change-password-submit-button' })
        .props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.auth.changePassword, {
      currentPassword: 'OldPass@1',
      newPassword: 'NewPass@2',
    });
    expect(
      activeRenderer!.root.findByProps({ testID: 'profile-edit-modal' }).props
        .visible,
    ).toBe(false);
    expect(collectTexts(activeRenderer!)).toContain(
      'Password changed successfully',
    );
  });

  test('navigates from MainDrawer My Profile item to ProfileScreen', async () => {
    jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: {
        success: true,
        message: 'Current user retrieved successfully',
        data: SAMPLE_CURRENT_USER,
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider initialMetrics={safeMetrics}>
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

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: `drawer-item-${routes.main.profile}` })
        .props.onPress();
      await flushPromises();
    });

    expect(navigationRef.getCurrentRoute()?.name).toBe(routes.main.profile);
    expect(
      activeRenderer!.root.findByProps({ testID: 'profile-screen' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'profile-about-us-button',
      }).length,
    ).toBeGreaterThan(0);
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'profile-privacy-policy-button',
      }).length,
    ).toBeGreaterThan(0);
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'profile-terms-policy-button',
      }).length,
    ).toBeGreaterThan(0);
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'profile-delete-account-button',
      }).length,
    ).toBeGreaterThan(0);
  });
});
