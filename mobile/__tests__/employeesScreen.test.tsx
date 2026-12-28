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
import EmployeesScreen from '../src/screen/main/employees';
import { store } from '../src/redux';
import { setAuthenticated, setUnauthenticated } from '../src/redux/reducer/auth';
import {
  apiClient,
  API_ENDPOINTS,
  type AuthUserRole,
  type EmployeeRecord,
  type InvitationRecord,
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

const SAMPLE_EMPLOYEES: EmployeeRecord[] = [
  {
    _id: 'emp-1',
    employeeId: 'EMP001',
    firstName: 'Anjali',
    lastName: 'Kirar',
    email: 'anjali@vardaan.org',
    phone: '+91 98765 00001',
    gender: 'female',
    positionId: { _id: 'pos-1', name: 'Staff Nurse' },
    userId: {
      _id: 'u-emp-1',
      role: 'employee',
      aadharNumber: '123456789012',
      registrationNumber: 'RN-7721',
      address: '22 Vijay Nagar, Indore, MP',
      modules: ['core', 'hrms'],
      permissions: ['hospital.view'],
    },
    dateOfJoining: '2026-01-15T00:00:00.000Z',
    lastWorkingDay: null,
    employmentStatus: 'ACTIVE',
    createdAt: '2026-01-10T00:00:00.000Z',
  },
  {
    _id: 'emp-2',
    employeeId: 'EMP002',
    firstName: 'Nishi',
    lastName: 'Jha',
    email: 'nishi@vardaan.org',
    phone: '+91 98765 00002',
    gender: 'female',
    positionId: { _id: 'pos-2', name: 'HR Manager' },
    userId: { _id: 'u-self', role: 'employee' },
    dateOfJoining: '2026-02-01T00:00:00.000Z',
    employmentStatus: 'INACTIVE',
    createdAt: '2026-02-01T00:00:00.000Z',
  },
];

const SAMPLE_INVITATIONS: InvitationRecord[] = [
  {
    _id: 'inv-1',
    firstName: 'Rohit',
    lastName: 'Verma',
    email: 'rohit@vardaan.org',
    positionId: { _id: 'pos-1', name: 'Staff Nurse' },
    status: 'pending',
    createdAt: '2026-12-01T00:00:00.000Z',
    expiresAt: '2099-12-10T00:00:00.000Z',
  },
  {
    _id: 'inv-2',
    firstName: 'Meera',
    lastName: 'Nair',
    email: 'meera@vardaan.org',
    positionId: { _id: 'pos-2', name: 'HR Manager' },
    status: 'cancelled',
    createdAt: '2026-11-15T00:00:00.000Z',
    expiresAt: '2026-11-22T00:00:00.000Z',
  },
];

function dispatchEmployeesUser(
  role: AuthUserRole,
  permissions: readonly string[] = [],
  modules: readonly string[] = ['core', 'hrms'],
  id = 'u-admin',
  employeeId?: string,
) {
  store.dispatch(
    setAuthenticated({
      user: {
        id,
        employeeId,
        name: role === 'admin' ? 'Dr. Admin' : 'Nishi Jha',
        email: role === 'admin' ? 'admin@vardaan.org' : 'nishi@vardaan.org',
        role,
        hospitalName: 'Vardaan Care',
        positionName: role === 'admin' ? 'Administrator' : 'HR Manager',
        modules: [...modules],
        permissions: [...permissions],
      },
      accessToken: 'employees-jwt-token',
    }),
  );
}

function mockEmployeesApi() {
  return jest.spyOn(apiClient, 'get').mockImplementation(async url => {
    if (url === API_ENDPOINTS.hrms.employees.base) {
      return {
        data: {
          success: true,
          data: {
            employees: SAMPLE_EMPLOYEES,
            pagination: { page: 1, limit: 10, total: 2, totalPages: 1 },
          },
        },
      };
    }
    if (url === API_ENDPOINTS.hrms.employees.stats) {
      return {
        data: {
          success: true,
          data: {
            total: 2,
            active: 1,
            inactive: 1,
            pendingInvitations: 1,
          },
        },
      };
    }
    if (url === API_ENDPOINTS.hrms.employees.invitations) {
      return {
        data: {
          success: true,
          data: SAMPLE_INVITATIONS,
        },
      };
    }
    if (url === API_ENDPOINTS.positions.base) {
      return {
        data: {
          success: true,
          data: [
            { _id: 'pos-1', name: 'Staff Nurse', status: 'active' },
            { _id: 'pos-2', name: 'HR Manager', status: 'active' },
          ],
        },
      };
    }
    return { data: { success: true, data: null } };
  });
}

describe('EmployeesScreen', () => {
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

  test('renders KPIs, Employees list, Details modal, and hides self-edit/status actions', async () => {
    dispatchEmployeesUser(
      'employee',
      [
        PERMISSIONS.EMPLOYEE_VIEW,
        PERMISSIONS.EMPLOYEE_UPDATE,
        PERMISSIONS.EMPLOYEE_DELETE,
      ],
      ['core', 'hrms'],
      'u-self',
      'emp-2',
    );
    const getSpy = mockEmployeesApi();

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <EmployeesScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.employees.base, {
      params: { page: 1, limit: 100, search: undefined, status: undefined },
    });
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.employees.stats);
    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.employees.invitations,
    );

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Employees');
    expect(texts).toContain('Total Employees');
    expect(texts).toContain('Anjali Kirar');
    expect(texts).toContain('Nishi Jha');
    expect(texts).toContain('EMP001');

    // No invite button because employee lacks EMPLOYEE_CREATE
    expect(
      activeRenderer!.root.findAllByProps({ testID: 'employees-invite-button' }),
    ).toHaveLength(0);

    // Self row (emp-2) must NOT have status toggle or edit button
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'employee-status-toggle-emp-2',
      }),
    ).toHaveLength(0);
    expect(
      activeRenderer!.root.findAllByProps({ testID: 'employee-edit-emp-2' }),
    ).toHaveLength(0);

    // Non-self active row (emp-1) has edit & deactivate
    expect(
      activeRenderer!.root.findAllByProps({ testID: 'employee-edit-emp-1' })
        .length,
    ).toBeGreaterThan(0);
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'employee-status-toggle-emp-1',
      }).length,
    ).toBeGreaterThan(0);

    // Open details modal
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'employee-view-emp-1' })
        .props.onPress();
      await flushPromises();
    });

    const detailsModal = activeRenderer!.root.findByProps({
      testID: 'employee-details-modal',
    });
    expect(detailsModal.props.visible).toBe(true);
    const detailsTexts = collectTexts(activeRenderer!);
    expect(detailsTexts).toContain('Vardaan Account');
    expect(detailsTexts).toContain('123456789012');
    expect(detailsTexts).toContain('RN-7721');
    expect(detailsTexts).toContain('22 Vijay Nagar, Indore, MP');
  });

  test('admin can invite a new employee and edit an employee', async () => {
    dispatchEmployeesUser('admin', Object.values(PERMISSIONS));
    mockEmployeesApi();

    const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValue({
      data: {
        success: true,
        message: 'Employee invitation sent successfully',
        data: { _id: 'inv-new' },
      },
    });
    const patchSpy = jest.spyOn(apiClient, 'patch').mockResolvedValue({
      data: {
        success: true,
        message: 'Employee updated successfully',
        data: SAMPLE_EMPLOYEES[0],
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <EmployeesScreen />
        </Provider>,
      );
      await flushPromises();
    });

    // Open Invite modal
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'employees-invite-button' })
        .props.onPress();
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findByProps({ testID: 'employee-invite-modal' }).props
        .visible,
    ).toBe(true);

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'employee-invite-first-name' })
        .props.onChangeText('Karan');
      activeRenderer!.root
        .findByProps({ testID: 'employee-invite-last-name' })
        .props.onChangeText('Malik');
      activeRenderer!.root
        .findByProps({ testID: 'employee-invite-email' })
        .props.onChangeText('karan@vardaan.org');
      activeRenderer!.root
        .findByProps({ testID: 'employee-invite-position' })
        .props.onChange('pos-1');
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'employee-invite-submit' })
        .props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.employees.invite,
      expect.objectContaining({
        firstName: 'Karan',
        lastName: 'Malik',
        email: 'karan@vardaan.org',
        positionId: 'pos-1',
      }),
    );
    expect(
      activeRenderer!.root.findByProps({ testID: 'employee-invite-modal' }).props
        .visible,
    ).toBe(false);
    expect(collectTexts(activeRenderer!)).toContain(
      'Invitation sent successfully.',
    );

    // Open Edit modal on emp-1
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'employee-edit-emp-1' })
        .props.onPress();
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findByProps({ testID: 'employee-edit-modal' }).props
        .visible,
    ).toBe(true);

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'employee-edit-first-name' })
        .props.onChangeText('Anjali Updated');
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'employee-edit-submit' })
        .props.onPress();
      await flushPromises();
    });

    expect(patchSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.employees.byId('emp-1'),
      expect.objectContaining({
        firstName: 'Anjali Updated',
        lastName: 'Kirar',
        email: 'anjali@vardaan.org',
      }),
    );
    expect(
      activeRenderer!.root.findByProps({ testID: 'employee-edit-modal' }).props
        .visible,
    ).toBe(false);
    expect(collectTexts(activeRenderer!)).toContain(
      'Employee updated successfully.',
    );
  });

  test('admin can deactivate employee and manage invitations tab (resend/cancel/filter)', async () => {
    dispatchEmployeesUser('admin', Object.values(PERMISSIONS));
    mockEmployeesApi();

    const patchSpy = jest.spyOn(apiClient, 'patch').mockResolvedValue({
      data: { success: true, message: 'Updated' },
    });
    const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValue({
      data: { success: true, message: 'Resent' },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <EmployeesScreen />
        </Provider>,
      );
      await flushPromises();
    });

    // Deactivate emp-1
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'employee-status-toggle-emp-1' })
        .props.onPress();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'employee-status-confirm' })
        .props.onPress();
      await flushPromises();
    });

    expect(patchSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.employees.status('emp-1'),
      { status: 'INACTIVE' },
    );
    expect(collectTexts(activeRenderer!)).toContain(
      'Employee deactivated successfully.',
    );

    // Switch to Pending Invitations tab
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'employees-section-tabs' })
        .props.onChange('invitations');
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('rohit@vardaan.org');
    expect(collectTexts(activeRenderer!)).not.toContain('meera@vardaan.org');

    // Resend inv-1
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'invitation-resend-inv-1' })
        .props.onPress();
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'invitation-action-confirm' })
        .props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.employees.resendInvitation('inv-1'),
    );

    // Filter to All Invitations -> meera@vardaan.org appears
    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'invitations-status-filter-select' })
        .props.onChange('all');
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('meera@vardaan.org');
  });

  test('navigating from MainDrawer to Employees loads EmployeesScreen', async () => {
    await saveAuthToken('drawer-employees-token');
    dispatchEmployeesUser('admin', Object.values(PERMISSIONS));
    const getSpy = mockEmployeesApi();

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
      testID: `drawer-item-${routes.main.employees}`,
    });

    await ReactTestRenderer.act(async () => {
      drawerItem.props.onPress();
      await flushPromises();
    });

    expect(navigationRef.getCurrentRoute()?.name).toBe(routes.main.employees);
    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.employees.base,
      expect.any(Object),
    );
    expect(collectTexts(activeRenderer!)).toContain('Anjali Kirar');
  });

  test('filters employees by positionId and searches invitations locally', async () => {
    dispatchEmployeesUser('admin', Object.values(PERMISSIONS));
    const getSpy = mockEmployeesApi();

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <EmployeesScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const positionSelect = activeRenderer!.root.findByProps({
      testID: 'employees-position-filter-select',
    });
    await ReactTestRenderer.act(async () => {
      positionSelect.props.onChange('pos-1');
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.employees.base,
      {
        params: expect.objectContaining({
          positionId: 'pos-1',
        }),
      },
    );

    await ReactTestRenderer.act(async () => {
      activeRenderer!.root
        .findByProps({ testID: 'employees-section-tabs' })
        .props.onChange('invitations');
      await flushPromises();
    });

    const invSearch = activeRenderer!.root.findByProps({
      testID: 'invitations-search-input',
    });
    await ReactTestRenderer.act(async () => {
      invSearch.props.onChangeText('no-such-candidate');
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).not.toContain('rohit@vardaan.org');
  });
});
