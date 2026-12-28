import React from 'react';
import { Text } from 'react-native';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import AttendanceScreen from '../src/screen/main/attendance';
import { store } from '../src/redux';
import { setAuthenticated, setUnauthenticated } from '../src/redux/reducer/auth';
import {
  apiClient,
  API_ENDPOINTS,
  type AuthUserRole,
} from '../src/services/api';
import { PERMISSIONS } from '../src/utils';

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

function dispatchAttendanceUser(
  role: AuthUserRole,
  permissions: readonly string[] = [],
  modules: readonly string[] = ['core', 'hrms'],
  name = 'Priya Sharma',
) {
  store.dispatch(
    setAuthenticated({
      user: {
        id: 'u-att-1',
        name,
        email: 'priya@vardaan.org',
        role,
        hospitalName: 'Vardaan Care',
        positionName: role === 'employee' ? 'Senior Nurse' : 'Hospital Admin',
        modules: [...modules],
        permissions: [...permissions],
      },
      accessToken: 'att-jwt-token',
    }),
  );
}

describe('AttendanceScreen', () => {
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
  });

  test('standard employee sees self-service Today card, KPIs, and My Attendance / Regularization tabs only', async () => {
    dispatchAttendanceUser('employee', []);

    const now = new Date();
    const pad2 = (n: number) => String(n).padStart(2, '0');
    const yearMonth = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
    const recordDateKey = `${yearMonth}-08`;

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.hrms.attendance.today) {
          return { data: { success: true, data: null } };
        }
        if (url === API_ENDPOINTS.hrms.attendance.stats) {
          return {
            data: {
              success: true,
              data: {
                present: 14,
                halfDay: 1,
                absent: 0,
                workingDays: 15,
                totalRecords: 15,
                totalWorkingMinutes: 7200,
                averageWorkingHoursPerDay: '8.0',
              },
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.attendance.my) {
          return {
            data: {
              success: true,
              data: [
                {
                  _id: 'my-1',
                  dateStr: recordDateKey,
                  status: 'PRESENT',
                  checkIn: `${recordDateKey}T09:00:00.000Z`,
                  checkOut: `${recordDateKey}T17:30:00.000Z`,
                  workingMinutes: 510,
                  notes: 'Shift completed',
                },
              ],
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.attendance.myRegularizations) {
          return { data: { success: true, data: [] } };
        }
        throw new Error(`Unexpected GET ${url}`);
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <AttendanceScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.attendance.today, {
      params: expect.objectContaining({ dateStr: expect.any(String) }),
    });
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.attendance.my, {
      params: { month: now.getMonth() + 1, year: now.getFullYear() },
    });
    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.attendance.myRegularizations,
      undefined,
    );
    expect(getSpy).not.toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.attendance.base,
      undefined,
    );
    expect(getSpy).not.toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.attendance.regularization,
      undefined,
    );

    expect(
      activeRenderer!.root.findByProps({ testID: 'attendance-attendance-card' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'attendance-monthly-attendance-card',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'attendance-tab-panel-my',
      }),
    ).toBeDefined();

    const sectionTabsNode = activeRenderer!.root.findByProps({
      testID: 'attendance-section-tabs',
    });
    expect(
      sectionTabsNode.props.tabs.map((t: { label: string; value: string }) => ({
        label: t.label,
        value: t.value,
      })),
    ).toEqual([{ label: 'Attendance', value: 'overview' }]);

    const overviewTabsNode = activeRenderer!.root.findByProps({
      testID: 'attendance-overview-tabs',
    });
    expect(
      overviewTabsNode.props.tabs.map(
        (t: { label: string; value: string }) => ({
          label: t.label,
          value: t.value,
        }),
      ),
    ).toEqual([
      { label: 'My Attendance', value: 'my' },
      { label: 'My Regularization', value: 'regularization' },
    ]);

    // Calendar and Attendance History are rendered (without Daily Log)
    expect(
      activeRenderer!.root.findByProps({ testID: 'attendance-my-calendar' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'attendance-my-daily-log-card',
      }).length,
    ).toBe(0);
    expect(
      activeRenderer!.root.findByProps({
        testID: 'attendance-my-history-list',
      }),
    ).toBeDefined();
    expect(collectTexts(activeRenderer!)).toContain('8h 30m');

    // Selecting a date updates selected calendar cell cleanly
    const recordDayBtn = activeRenderer!.root.findByProps({
      testID: `attendance-my-calendar-day-${recordDateKey}`,
    });
    await ReactTestRenderer.act(async () => {
      recordDayBtn.props.onPress();
    });
    expect(
      activeRenderer!.root.findByProps({
        testID: `attendance-my-calendar-day-${recordDateKey}`,
      }).props.accessibilityState,
    ).toEqual({ selected: true });
  });

  test('admin sees ONLY Regularization Requests and Workforce Attendance (no Check-In, no personal KPIs, no My Attendance)', async () => {
    dispatchAttendanceUser('admin', [], ['core', 'hrms'], 'Admin User');

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.hrms.attendance.stats) {
          return {
            data: {
              success: true,
              data: {
                present: 18,
                halfDay: 1,
                absent: 1,
                onLeave: 2,
                workingDays: 19,
                totalRecords: 22,
                totalWorkingMinutes: 9120,
                averageWorkingHoursPerDay: '8.0',
              },
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.attendance.base) {
          return {
            data: {
              success: true,
              data: [
                {
                  _id: 'wf-att-1',
                  dateStr: '2026-12-09',
                  status: 'PRESENT',
                  checkIn: '2026-12-09T09:05:00.000Z',
                  checkOut: null,
                  employeeId: {
                    _id: 'emp-1',
                    firstName: 'Neha',
                    lastName: 'Verma',
                    employeeId: 'EMP-021',
                    positionId: { name: 'Nurse' },
                  },
                },
              ],
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.attendance.stats) {
          return {
            data: {
              success: true,
              data: {
                present: 12,
                halfDay: 1,
                absent: 0,
                onLeave: 1,
                workingDays: 13,
                totalRecords: 14,
                totalWorkingMinutes: 5760,
                averageWorkingHoursPerDay: '7.4',
              },
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.attendance.regularization) {
          return {
            data: {
              success: true,
              data: [
                {
                  _id: 'reg-wf-1',
                  dateStr: '2026-12-08',
                  requestedStatus: 'PRESENT',
                  status: 'PENDING',
                  reason: 'Biometric offline',
                  employeeId: {
                    _id: 'emp-2',
                    firstName: 'Ravi',
                    lastName: 'Kulkarni',
                    employeeId: 'EMP-014',
                    positionId: { name: 'Pharmacist' },
                  },
                },
              ],
            },
          };
        }
        throw new Error(`Unexpected GET ${url}`);
      });

    const patchSpy = jest
      .spyOn(apiClient, 'patch')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.hrms.attendance.approveRegularization('reg-wf-1')) {
          return {
            data: {
              success: true,
              message: 'Regularization request approved successfully.',
              data: { _id: 'reg-wf-1', status: 'APPROVED', requestedStatus: 'PRESENT' },
            },
          };
        }
        throw new Error(`Unexpected PATCH ${url}`);
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <AttendanceScreen />
        </Provider>,
      );
      await flushPromises();
    });

    // Must not call employee self endpoints
    expect(getSpy).not.toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.attendance.today,
      expect.anything(),
    );
    expect(getSpy).not.toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.attendance.my,
      undefined,
    );
    expect(getSpy).not.toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.attendance.myRegularizations,
      undefined,
    );

    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'attendance-attendance-card',
      }).length,
    ).toBe(0);
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'attendance-monthly-attendance-card',
      }).length,
    ).toBe(0);

    const sectionTabsNode = activeRenderer!.root.findByProps({
      testID: 'attendance-section-tabs',
    });
    expect(
      sectionTabsNode.props.tabs.map((t: { label: string; value: string }) => ({
        label: t.label,
        value: t.value,
      })),
    ).toEqual([
      { label: 'Attendance', value: 'overview' },
      { label: 'Action', value: 'action' },
    ]);
    expect(
      activeRenderer!.root.findByProps({
        testID: 'attendance-tab-panel-regularization-requests',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root
        .findByProps({ testID: 'attendance-workforce-reg-filter' })
        .props.tabs.map((t: { label: string; value: string }) => t.label),
    ).toEqual(['All', 'Pending', 'Approved', 'Rejected', 'Cancelled']);

    // Admin approves regularization request via confirmation dialog and receives backend message
    const approveBtn = activeRenderer!.root.findByProps({
      testID: 'attendance-reg-approve-reg-wf-1',
    });
    await ReactTestRenderer.act(async () => {
      approveBtn.props.onPress();
      await flushPromises();
    });

    const confirmApproveBtn = activeRenderer!.root.findByProps({
      testID: 'approve-reg-modal-confirm',
    });
    await ReactTestRenderer.act(async () => {
      confirmApproveBtn.props.onPress();
      await flushPromises();
    });

    expect(patchSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.attendance.approveRegularization('reg-wf-1'),
    );
    expect(
      activeRenderer!.root.findByProps({
        testID: 'attendance-action-feedback-success',
      }),
    ).toBeDefined();
    expect(collectTexts(activeRenderer!)).toContain(
      'Regularization request approved successfully.',
    );

    // Switch to Attendance section -> Workforce Attendance
    await ReactTestRenderer.act(async () => {
      sectionTabsNode.props.onChange('overview');
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findByProps({
        testID: 'attendance-tab-panel-workforce',
      }),
    ).toBeDefined();
    expect(collectTexts(activeRenderer!)).toContain('Neha Verma');
  });

  test('employee Priya with ATTENDANCE_MANAGE gets self-service AND both governance tabs', async () => {
    dispatchAttendanceUser(
      'employee',
      [PERMISSIONS.ATTENDANCE_MANAGE],
      ['core', 'hrms'],
      'Priya Sharma',
    );

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.hrms.attendance.today) {
        return { data: { success: true, data: null } };
      }
      if (url === API_ENDPOINTS.hrms.attendance.stats) {
        return { data: { success: true, data: null } };
      }
      if (url === API_ENDPOINTS.hrms.attendance.my) {
        return { data: { success: true, data: [] } };
      }
      if (url === API_ENDPOINTS.hrms.attendance.myRegularizations) {
        return {
          data: {
            success: true,
            data: [
              {
                _id: 'my-reg-1',
                dateStr: '2026-12-07',
                requestedStatus: 'PRESENT',
                status: 'PENDING',
                reason: 'Forgot badge',
              },
            ],
          },
        };
      }
      if (url === API_ENDPOINTS.hrms.attendance.base) {
        return { data: { success: true, data: [] } };
      }
      if (url === API_ENDPOINTS.hrms.attendance.regularization) {
        return { data: { success: true, data: [] } };
      }
      throw new Error(`Unexpected GET ${url}`);
    });

    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.hrms.attendance.stats) {
          return {
            data: {
              success: true,
              data: {
                present: 12,
                halfDay: 1,
                absent: 0,
                onLeave: 1,
                workingDays: 13,
                totalRecords: 14,
                totalWorkingMinutes: 5760,
                averageWorkingHoursPerDay: '7.4',
              },
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.attendance.regularization) {
          return {
            data: {
              success: true,
              message: 'Regularization request submitted successfully.',
              data: {
                _id: 'my-reg-new',
                dateStr: '2026-12-08',
                requestedStatus: 'PRESENT',
                status: 'PENDING',
              },
            },
          };
        }
        throw new Error(`Unexpected POST ${url}`);
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <AttendanceScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findByProps({ testID: 'attendance-attendance-card' }),
    ).toBeDefined();

    const sectionTabsNode = activeRenderer!.root.findByProps({
      testID: 'attendance-section-tabs',
    });
    expect(
      sectionTabsNode.props.tabs.map((t: { value: string }) => t.value),
    ).toEqual(['overview', 'action']);

    const overviewTabsNode = activeRenderer!.root.findByProps({
      testID: 'attendance-overview-tabs',
    });
    expect(
      overviewTabsNode.props.tabs.map((t: { value: string }) => t.value),
    ).toEqual(['my', 'regularization', 'workforce']);

    // Switch to Regularization sub-tab & submit a request via RequestRegularizationModal
    await ReactTestRenderer.act(async () => {
      overviewTabsNode.props.onChange('regularization');
      await flushPromises();
    });

    const openModalBtn = activeRenderer!.root.findByProps({
      testID: 'attendance-request-regularization-button',
    });
    await ReactTestRenderer.act(async () => {
      openModalBtn.props.onPress();
    });

    expect(
      activeRenderer!.root.findByProps({
        testID: 'request-regularization-modal',
      }).props.visible,
    ).toBe(true);

    const pressByTestId = (testID: string) => {
      const target = activeRenderer!.root
        .findAllByProps({ testID })
        .find(node => typeof node.props?.onPress === 'function');
      expect(target).toBeDefined();
      target!.props.onPress();
    };

    await ReactTestRenderer.act(async () => {
      pressByTestId('reg-modal-checkin-picker');
    });
    await ReactTestRenderer.act(async () => {
      pressByTestId('reg-modal-checkin-picker-hour-09');
      pressByTestId('reg-modal-checkin-picker-minute-00');
      pressByTestId('reg-modal-checkin-picker-period-AM');
    });
    await ReactTestRenderer.act(async () => {
      pressByTestId('reg-modal-checkin-picker-confirm');
    });

    await ReactTestRenderer.act(async () => {
      pressByTestId('reg-modal-checkout-picker');
    });
    await ReactTestRenderer.act(async () => {
      pressByTestId('reg-modal-checkout-picker-hour-05');
      pressByTestId('reg-modal-checkout-picker-minute-30');
      pressByTestId('reg-modal-checkout-picker-period-PM');
    });
    await ReactTestRenderer.act(async () => {
      pressByTestId('reg-modal-checkout-picker-confirm');
    });

    const reasonInput = activeRenderer!.root.findByProps({
      testID: 'reg-modal-reason-input',
    });

    await ReactTestRenderer.act(async () => {
      reasonInput.props.onChangeText('Network error during morning check-in');
    });

    const submitBtn = activeRenderer!.root.findByProps({
      testID: 'reg-modal-submit-button',
    });
    await ReactTestRenderer.act(async () => {
      submitBtn.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.attendance.regularization,
      expect.objectContaining({
        requestedStatus: 'PRESENT',
        requestedCheckIn: '09:00',
        requestedCheckOut: '17:30',
        isOvernightShift: false,
        reason: 'Network error during morning check-in',
      }),
    );
    expect(
      activeRenderer!.root.findByProps({
        testID: 'request-regularization-modal',
      }).props.visible,
    ).toBe(false);
    expect(collectTexts(activeRenderer!)).toContain(
      'Regularization request submitted successfully.',
    );
  });

  test('supports month-wise lookup in My Attendance and month + employee search in Workforce Attendance', async () => {
    jest.useFakeTimers({ doNotFake: ['setImmediate', 'nextTick'] });
    const currentYear = new Date().getFullYear();

    dispatchAttendanceUser('admin', [], ['core', 'hrms'], 'Admin User');

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async (url, config) => {
        if (url === API_ENDPOINTS.hrms.attendance.stats) {
          return {
            data: {
              success: true,
              data: {
                present: 12,
                halfDay: 1,
                absent: 0,
                onLeave: 1,
                workingDays: 13,
                totalRecords: 14,
                totalWorkingMinutes: 5760,
                averageWorkingHoursPerDay: '7.4',
              },
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.attendance.regularization) {
          return { data: { success: true, data: [] } };
        }
        if (url === API_ENDPOINTS.hrms.attendance.stats) {
          return {
            data: {
              success: true,
              data: {
                present: 18,
                halfDay: 1,
                absent: 1,
                onLeave: 2,
                workingDays: 19,
                totalRecords: 22,
                totalWorkingMinutes: 9120,
                averageWorkingHoursPerDay: '8.0',
              },
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.attendance.base) {
          const params = config?.params as
            | { month?: number; search?: string }
            | undefined;
          const month = params?.month;
          const search = params?.search;
          if (month === 11 && search === 'Neha') {
            return {
              data: {
                success: true,
                data: [
                  {
                    _id: 'wf-nov-1',
                    dateStr: `${currentYear}-11-14`,
                    status: 'PRESENT',
                    workingMinutes: 480,
                    employeeId: {
                      _id: 'emp-1',
                      firstName: 'Neha',
                      lastName: 'Verma',
                      employeeId: 'EMP-021',
                      positionId: { name: 'Nurse' },
                    },
                  },
                ],
              },
            };
          }
          return { data: { success: true, data: [] } };
        }
        throw new Error(`Unexpected GET ${url}`);
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <AttendanceScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const sectionTabsNode = activeRenderer!.root.findByProps({
      testID: 'attendance-section-tabs',
    });
    await ReactTestRenderer.act(async () => {
      sectionTabsNode.props.onChange('overview');
      await flushPromises();
    });

    const searchInput = activeRenderer!.root.findByProps({
      testID: 'attendance-workforce-search',
    });
    const monthSelect = activeRenderer!.root.findByProps({
      testID: 'attendance-workforce-month-filter',
    });

    await ReactTestRenderer.act(async () => {
      searchInput.props.onChangeText('Neha');
      monthSelect.props.onChange('11');
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(350);
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.attendance.base, {
      params: {
        page: 1,
        limit: 100,
        includeAbsent: true,
        month: 11,
        year: currentYear,
        search: 'Neha',
      },
    });
    expect(
      activeRenderer!.root.findByProps({
        testID: 'attendance-workforce-summary',
      }),
    ).toBeDefined();
    expect(collectTexts(activeRenderer!)).toContain('Neha Verma');

    jest.useRealTimers();
  });

  test('passes workforce status filter and regularization search + month/year params to APIs', async () => {
    jest.useFakeTimers({ doNotFake: ['setImmediate', 'nextTick'] });
    const currentYear = new Date().getFullYear();

    dispatchAttendanceUser('admin', [], ['core', 'hrms'], 'Admin User');

    const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: { success: true, data: [] },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <AttendanceScreen />
        </Provider>,
      );
      await flushPromises();
    });

    // Workforce status filter
    const sectionTabs = activeRenderer!.root.findByProps({
      testID: 'attendance-section-tabs',
    });
    await ReactTestRenderer.act(async () => {
      sectionTabs.props.onChange('overview');
      await flushPromises();
    });

    const statusSelect = activeRenderer!.root.findByProps({
      testID: 'attendance-workforce-status-filter',
    });
    await ReactTestRenderer.act(async () => {
      statusSelect.props.onChange('HALF_DAY');
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.attendance.base, {
      params: expect.objectContaining({
        page: 1,
        limit: 100,
        status: 'HALF_DAY',
      }),
    });

    // Switch to Action tab -> Regularization search & month/year
    await ReactTestRenderer.act(async () => {
      sectionTabs.props.onChange('action');
      await flushPromises();
    });

    const regSearch = activeRenderer!.root.findByProps({
      testID: 'attendance-workforce-reg-search',
    });
    const regMonth = activeRenderer!.root.findByProps({
      testID: 'attendance-workforce-reg-month-filter',
    });

    await ReactTestRenderer.act(async () => {
      regSearch.props.onChangeText('Anjali');
      regMonth.props.onChange('11');
      await flushPromises();
    });

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(350);
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.attendance.regularization,
      {
        params: {
          page: 1,
          limit: 100,
          month: 11,
          year: currentYear,
          search: 'Anjali',
        },
      },
    );

    jest.useRealTimers();
  });

  test('displays ON_LEAVE badge and disables check-in when today attendance is ON_LEAVE', async () => {
    dispatchAttendanceUser('employee', []);

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.hrms.attendance.today) {
        return {
          data: {
            success: true,
            data: {
              _id: 'att-leave-1',
              dateStr: '2026-12-23',
              status: 'ON_LEAVE',
            },
          },
        };
      }
      if (url === API_ENDPOINTS.hrms.attendance.stats) {
        return {
          data: {
            success: true,
            data: {
              present: 10,
              halfDay: 0,
              absent: 0,
              onLeave: 1,
              workingDays: 10,
              totalRecords: 11,
              totalWorkingMinutes: 4800,
              averageWorkingHoursPerDay: '8.0',
            },
          },
        };
      }
      return { data: { success: true, data: [] } };
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <AttendanceScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findByProps({
        testID: 'attendance-attendance-status-badge',
      }).props.label,
    ).toBe('On Leave');
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'attendance-checkin-button',
      }).length,
    ).toBe(0);
    expect(collectTexts(activeRenderer!)).toContain('On Leave: 1');
  });
});
