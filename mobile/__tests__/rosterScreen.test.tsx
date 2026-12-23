import React from 'react';
import { Share, Text } from 'react-native';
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
import RosterScreen from '../src/screen/main/roster';
import {
  apiClient,
  API_ENDPOINTS,
  clearAuthMeCache,
  type AuthUserRole,
  type EmployeeRecord,
  type MyRosterAssignment,
  type RosterMatrixTemplateRecord,
  type RosterRecord,
  type RosterTemplateRecord,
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

const SAMPLE_DRAFT_ROSTER: RosterRecord = {
  _id: 'ros-draft-1',
  title: 'DEC NURSING DRAFT',
  startDate: '2026-12-01',
  endDate: '2026-12-10',
  status: 'DRAFT',
  columns: [
    { id: 'col-1', title: 'MORNING', startTime: '08:00', endTime: '14:00', order: 1 },
  ],
  dutyAreas: [{ id: 'da-1', name: 'ICU WARD', order: 1 }],
  assignmentCount: 1,
  comments: [
    {
      _id: 'cmt-1',
      userId: { _id: 'u-1', name: 'Dr. Reviewer' },
      comment: 'Swap morning nurse coverage',
      resolved: true,
      createdAt: '2026-12-01T09:00:00.000Z',
    },
    {
      _id: 'cmt-2',
      userId: { _id: 'u-1', name: 'Nurse Reviewer' },
      comment: 'Check night shift handoff',
      resolved: false,
      createdAt: '2026-12-01T10:00:00.000Z',
    },
  ],
  assignments: [
    {
      _id: 'ass-1',
      date: '2026-12-01',
      columnId: 'col-1',
      shiftTitle: 'MORNING',
      startTime: '08:00',
      endTime: '14:00',
      dutyArea: 'ICU WARD',
      employeeId: {
        _id: 'emp-1',
        firstName: 'Anjali',
        lastName: 'Kirar',
        phone: '9876543210',
      },
    },
  ],
};

const SAMPLE_PUBLISHED_ROSTER: RosterRecord = {
  ...SAMPLE_DRAFT_ROSTER,
  _id: 'ros-pub-1',
  title: 'CURRENT HOSPITAL ROSTER',
  startDate: '2099-01-01',
  endDate: '2099-01-10',
  status: 'PUBLISHED',
  assignments: [
    {
      _id: 'ass-pub-1',
      date: '2099-01-01',
      columnId: 'col-1',
      shiftTitle: 'MORNING',
      startTime: '08:00',
      endTime: '14:00',
      dutyArea: 'ICU WARD',
      employeeName: 'Anjali Kirar',
      employeeId: 'emp-1',
    },
  ],
};

const SAMPLE_TEMPLATES: RosterTemplateRecord[] = [
  {
    _id: 'tpl-1',
    name: 'Standard ICU Layout',
    description: '24h ICU shift pattern',
    columns: [
      { id: 'col-1', title: 'MORNING', startTime: '08:00', endTime: '16:00' },
    ],
    dutyAreas: [{ id: 'da-1', name: 'ICU' }],
    isActive: true,
  },
];

const SAMPLE_MATRIX_TEMPLATES: RosterMatrixTemplateRecord[] = [
  {
    _id: 'mtx-1',
    name: 'Week A Nursing Matrix',
    rosterTemplateId: { _id: 'tpl-1', name: 'Standard ICU Layout' },
    columns: SAMPLE_TEMPLATES[0].columns,
    dutyAreas: SAMPLE_TEMPLATES[0].dutyAreas,
    assignments: [{ employeeId: 'emp-1', columnId: 'col-1', dutyAreaId: 'da-1' }],
  },
];

const SAMPLE_EMPLOYEES: EmployeeRecord[] = [
  {
    _id: 'emp-1',
    employeeId: 'EMP001',
    firstName: 'Anjali',
    lastName: 'Kirar',
    email: 'anjali@vardaan.org',
    employmentStatus: 'ACTIVE',
    positionId: { _id: 'pos-1', name: 'Nurse', rosterEligible: true },
    userId: { _id: 'u-1', status: 'active', role: 'employee', permissions: [] },
  },
];

const SAMPLE_MY_ROSTER: MyRosterAssignment[] = [
  {
    _id: 'my-1',
    rosterTitle: 'CURRENT HOSPITAL ROSTER',
    date: '2099-01-02',
    shiftTitle: 'MORNING',
    startTime: '08:00',
    endTime: '14:00',
    dutyArea: 'ICU WARD',
    notes: 'Carry handover log',
  },
];

function dispatchRosterUser(
  role: AuthUserRole,
  permissions: readonly string[] = [],
) {
  store.dispatch(
    setAuthenticated({
      user: {
        id: role === 'admin' ? 'u-admin-1' : 'u-emp-1',
        name: role === 'admin' ? 'Dr. Arjun Mehta' : 'Anjali Kirar',
        email: role === 'admin' ? 'admin@vardaan.org' : 'anjali@vardaan.org',
        role,
        hospitalId: 'hosp-1',
        hospitalName: 'Vardaan Care Hospital',
        positionName: role === 'admin' ? 'Hospital Admin' : 'Nurse',
        modules: ['core', 'hrms'],
        permissions: [...permissions],
      },
      accessToken: 'roster-jwt-token',
    }),
  );
}

function mockRosterGetRequests(rosterEligible = false) {
  return jest.spyOn(apiClient, 'get').mockImplementation(async url => {
    if (url === API_ENDPOINTS.auth.me) {
      return { data: { success: true, data: { rosterEligible } } };
    }
    if (url === API_ENDPOINTS.hrms.roster.base) {
      return {
        data: {
          success: true,
          data: [SAMPLE_DRAFT_ROSTER, SAMPLE_PUBLISHED_ROSTER],
        },
      };
    }
    if (url === API_ENDPOINTS.hrms.roster.byId('ros-draft-1')) {
      return { data: { success: true, data: SAMPLE_DRAFT_ROSTER } };
    }
    if (url === API_ENDPOINTS.hrms.roster.byId('ros-pub-1')) {
      return { data: { success: true, data: SAMPLE_PUBLISHED_ROSTER } };
    }
    if (url === API_ENDPOINTS.hrms.roster.history) {
      return { data: { success: true, data: [] } };
    }
    if (url === API_ENDPOINTS.hrms.roster.templates) {
      return { data: { success: true, data: SAMPLE_TEMPLATES } };
    }
    if (url === API_ENDPOINTS.hrms.roster.matrixTemplates) {
      return { data: { success: true, data: SAMPLE_MATRIX_TEMPLATES } };
    }
    if (url === API_ENDPOINTS.hrms.employees.base) {
      return {
        data: { success: true, data: { employees: SAMPLE_EMPLOYEES } },
      };
    }
    if (url === API_ENDPOINTS.hrms.roster.myRoster) {
      return { data: { success: true, data: SAMPLE_MY_ROSTER } };
    }
    if (url === API_ENDPOINTS.hrms.leaves.calendar) {
      return { data: { success: true, data: [] } };
    }
    return { data: { success: true, data: null } };
  });
}

describe('RosterScreen', () => {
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
    clearAuthMeCache();
    jest.restoreAllMocks();
  });

  test('renders Drafts, Published Matrix, and Templates tabs for roster manager and supports publishing and creation', async () => {
    dispatchRosterUser('admin', [PERMISSIONS.ROSTER_MANAGE]);
    mockRosterGetRequests(false);

    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockResolvedValue({ data: { success: true, data: SAMPLE_DRAFT_ROSTER } });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <Provider store={store}>
            <AppToastProvider>
              <RosterScreen />
            </AppToastProvider>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('DEC NURSING DRAFT');
    expect(texts).toContain('Create Roster');

    const publishBtn = activeRenderer!.root.findAllByProps({
      testID: 'draft-publish-ros-draft-1',
    })[0];

    await ReactTestRenderer.act(async () => {
      publishBtn.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.roster.publish('ros-draft-1'),
    );

    const createRosterBtn = activeRenderer!.root.findAllByProps({
      testID: 'roster-create-btn',
    })[0];

    await ReactTestRenderer.act(async () => {
      createRosterBtn.props.onPress();
      await flushPromises();
    });

    const titleInput = activeRenderer!.root.findAllByProps({
      testID: 'roster-title-input',
    })[0];

    await ReactTestRenderer.act(async () => {
      titleInput.props.onChangeText('JAN ICU ROSTER');
      await flushPromises();
    });

    const submitRosterBtn = activeRenderer!.root.findAllByProps({
      testID: 'roster-builder-submit-btn',
    })[0];

    await ReactTestRenderer.act(async () => {
      submitRosterBtn.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.roster.base,
      expect.objectContaining({ title: 'JAN ICU ROSTER' }),
    );
  });

  test('opens Matrix tab, displays staff shifts, and handles 409 conflict overwrite during bulk assignment', async () => {
    dispatchRosterUser('admin', [PERMISSIONS.ROSTER_MANAGE]);
    mockRosterGetRequests(false);

    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockRejectedValueOnce({
        isAxiosError: true,
        response: {
          status: 409,
          data: {
            message: 'Overlap detected on 2099-01-01',
            existingAssignments: [
              { date: '2099-01-01', shiftTitle: 'MORNING', dutyArea: 'ICU WARD' },
            ],
          },
        },
      })
      .mockResolvedValueOnce({
        data: { success: true, data: { count: 1 } },
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <Provider store={store}>
            <AppToastProvider>
              <RosterScreen />
            </AppToastProvider>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    const matrixOpenBtn = activeRenderer!.root.findAllByProps({
      testID: 'draft-open-matrix-ros-draft-1',
    })[0];

    await ReactTestRenderer.act(async () => {
      matrixOpenBtn.props.onPress();
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('ICU WARD');
    expect(collectTexts(activeRenderer!)).toContain('Anjali Kirar');

    const addAssignBtn = activeRenderer!.root.findAllByProps({
      testID: 'add-assignment-ICU WARD-MORNING',
    })[0];

    await ReactTestRenderer.act(async () => {
      addAssignBtn.props.onPress();
      await flushPromises();
    });

    const empSelect = activeRenderer!.root.findAllByProps({
      testID: 'assignment-employee-select',
    })[0];

    await ReactTestRenderer.act(async () => {
      empSelect.props.onChange('emp-1');
      await flushPromises();
    });

    const assignSubmit = activeRenderer!.root.findAllByProps({
      testID: 'assignment-submit-btn',
    })[0];

    await ReactTestRenderer.act(async () => {
      assignSubmit.props.onPress();
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain(
      'Conflicting Shift Assignments Found',
    );

    const overwriteBtn = activeRenderer!.root.findAllByProps({
      testID: 'conflict-overwrite-btn',
    })[0];

    await ReactTestRenderer.act(async () => {
      overwriteBtn.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenLastCalledWith(
      API_ENDPOINTS.hrms.roster.bulkRangeAssignments('ros-draft-1'),
      expect.objectContaining({
        employeeId: 'emp-1',
        overwriteConflicts: true,
      }),
    );
  });

  test('shows My Roster tab with calendar and shift card for roster-eligible employee', async () => {
    dispatchRosterUser('employee', [PERMISSIONS.ROSTER_VIEW_OWN]);
    mockRosterGetRequests(true);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <Provider store={store}>
            <AppToastProvider>
              <RosterScreen />
            </AppToastProvider>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    const tabs = activeRenderer!.root.findByProps({ testID: 'roster-tabs' });
    await ReactTestRenderer.act(async () => {
      tabs.props.onChange('my-roster');
      await flushPromises();
    });

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Your Duty Schedule');
    expect(texts).toContain('NEXT DUTY');
    expect(texts).toContain('MORNING — ICU WARD');
    expect(texts).toContain('Note: Carry handover log');
  });

  test('tapping Roster in MainDrawer navigates to RosterScreen', async () => {
    await saveAuthToken('drawer-roster-token');
    dispatchRosterUser('employee', [PERMISSIONS.ROSTER_VIEW_OWN]);
    const getSpy = mockRosterGetRequests(true);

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
      testID: `drawer-item-${routes.main.roster}`,
    });

    await ReactTestRenderer.act(async () => {
      drawerItem.props.onPress();
      await flushPromises();
    });

    expect(navigationRef.getCurrentRoute()?.name).toBe(routes.main.roster);
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.roster.myRoster, {
      params: { tab: 'all' },
    });
  });

  test('skips management templates, active employees, and my-roster APIs when unauthorized or ineligible', async () => {
    dispatchRosterUser('employee', [PERMISSIONS.ROSTER_VIEW]);
    const getSpy = mockRosterGetRequests(false);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <Provider store={store}>
            <AppToastProvider>
              <RosterScreen />
            </AppToastProvider>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.roster.base,
      expect.anything(),
    );
    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.roster.history,
      expect.anything(),
    );
    expect(getSpy).not.toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.roster.templates,
      expect.anything(),
    );
    expect(getSpy).not.toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.roster.matrixTemplates,
      expect.anything(),
    );
    expect(getSpy).not.toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.employees.base,
      expect.anything(),
    );
    expect(getSpy).not.toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.roster.myRoster,
      expect.anything(),
    );
  });

  test('skips my-roster API for non-eligible admin', async () => {
    dispatchRosterUser('admin', [PERMISSIONS.ROSTER_MANAGE]);
    const getSpy = mockRosterGetRequests(false);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <Provider store={store}>
            <AppToastProvider>
              <RosterScreen />
            </AppToastProvider>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.roster.templates,
      expect.anything(),
    );
    expect(getSpy).not.toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.roster.myRoster,
      expect.anything(),
    );
  });

  test('exports formatted published roster schedule via Share sheet', async () => {
    dispatchRosterUser('admin', [PERMISSIONS.ROSTER_MANAGE]);
    mockRosterGetRequests(false);
    const shareSpy = jest
      .spyOn(Share, 'share')
      .mockResolvedValue({ action: 'sharedAction', activityType: undefined });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <Provider store={store}>
            <AppToastProvider>
              <RosterScreen />
            </AppToastProvider>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    const tabs = activeRenderer!.root.findByProps({ testID: 'roster-tabs' });
    await ReactTestRenderer.act(async () => {
      tabs.props.onChange('published-matrix');
      await flushPromises();
    });

    const exportBtn = activeRenderer!.root.findAllByProps({
      testID: 'roster-export-btn',
    })[0];

    await ReactTestRenderer.act(async () => {
      exportBtn.props.onPress();
      await flushPromises();
    });

    expect(shareSpy).toHaveBeenCalledTimes(1);
    expect(shareSpy.mock.calls[0][0].message).toContain(
      'CURRENT HOSPITAL ROSTER',
    );
    expect(shareSpy.mock.calls[0][0].message).toContain('[ICU WARD]');
  });

  test('filters published matrix staff and draft rosters by title and period', async () => {
    dispatchRosterUser('admin', [PERMISSIONS.ROSTER_MANAGE]);
    mockRosterGetRequests(false);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <Provider store={store}>
            <AppToastProvider>
              <RosterScreen />
            </AppToastProvider>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    // Drafts search
    const draftsSearch = activeRenderer!.root.findByProps({
      testID: 'roster-drafts-search',
    });
    await ReactTestRenderer.act(async () => {
      draftsSearch.props.onChangeText('NONEXISTENT');
      await flushPromises();
    });
    expect(collectTexts(activeRenderer!)).toContain('No Matching Draft Rosters');

    // Switch to Published Matrix & Find Staff filter
    const tabs = activeRenderer!.root.findByProps({ testID: 'roster-tabs' });
    await ReactTestRenderer.act(async () => {
      tabs.props.onChange('published-matrix');
      await flushPromises();
    });

    const staffSearch = activeRenderer!.root.findByProps({
      testID: 'roster-matrix-staff-search',
    });
    await ReactTestRenderer.act(async () => {
      staffSearch.props.onChangeText('UnknownPersonXYZ');
      await flushPromises();
    });
    expect(collectTexts(activeRenderer!)).toContain('No Staff Matching Search');
  });

  test('renders backend comment schema fields, supports clone & rosterEligible employee query', async () => {
    dispatchRosterUser('admin', [PERMISSIONS.ROSTER_MANAGE]);
    const getSpy = mockRosterGetRequests(false);
    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockResolvedValue({ data: { success: true, data: SAMPLE_DRAFT_ROSTER } });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <SafeAreaProvider>
          <Provider store={store}>
            <AppToastProvider>
              <RosterScreen />
            </AppToastProvider>
          </Provider>
        </SafeAreaProvider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.employees.base,
      expect.objectContaining({
        params: expect.objectContaining({ rosterEligible: true }),
      }),
    );

    const openMatrixBtn = activeRenderer!.root.findByProps({
      testID: 'draft-open-matrix-ros-draft-1',
    });
    await ReactTestRenderer.act(async () => {
      openMatrixBtn.props.onPress();
      await flushPromises();
    });

    const feedbackBtn = activeRenderer!.root.findByProps({
      testID: 'roster-feedback-btn',
    });
    expect(collectTexts(activeRenderer!)).toContain('Feedback (1)');

    await ReactTestRenderer.act(async () => {
      feedbackBtn.props.onPress();
      await flushPromises();
    });

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Dr. Reviewer');
    expect(texts).toContain('Resolved');
    expect(texts).toContain('Open');

    const cloneBtn = activeRenderer!.root.findByProps({
      testID: 'roster-clone-btn',
    });
    await ReactTestRenderer.act(async () => {
      cloneBtn.props.onPress();
      await flushPromises();
    });

    const cloneSubmit = activeRenderer!.root.findByProps({
      testID: 'roster-clone-submit-btn',
    });
    await ReactTestRenderer.act(async () => {
      cloneSubmit.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.roster.duplicate('ros-draft-1'),
      expect.objectContaining({ includeAssignments: true }),
    );
  });
});
