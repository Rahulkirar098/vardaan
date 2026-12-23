import React from 'react';
import { Text } from 'react-native';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import LeaveScreen from '../src/screen/main/leave';
import { store } from '../src/redux';
import { setAuthenticated, setUnauthenticated } from '../src/redux/reducer/auth';
import {
  apiClient,
  API_ENDPOINTS,
  type AuthUserRole,
} from '../src/services/api';
import { getLocalDateKey, PERMISSIONS } from '../src/utils';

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

function dispatchLeaveUser(
  role: AuthUserRole,
  permissions: readonly string[] = [],
  modules: readonly string[] = ['core', 'hrms'],
  id = 'u-leave-1',
) {
  store.dispatch(
    setAuthenticated({
      user: {
        id,
        name: 'Priya Sharma',
        email: 'priya@vardaan.org',
        role,
        hospitalName: 'Vardaan Care',
        positionName: role === 'employee' ? 'Senior Nurse' : 'Hospital Admin',
        modules: [...modules],
        permissions: [...permissions],
      },
      accessToken: 'leave-jwt-token',
    }),
  );
}

describe('LeaveScreen', () => {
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

  test('standard employee sees Apply Leave, My Leave, and Calendar tabs without management KPIs', async () => {
    dispatchLeaveUser('employee', []);
    const todayKey = getLocalDateKey(new Date());

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.hrms.leaves.my) {
          return {
            data: {
              success: true,
              data: {
                leaves: [
                  {
                    _id: 'lv-emp-1',
                    leaveType: 'CASUAL',
                    startDate: todayKey,
                    endDate: todayKey,
                    totalDays: 1,
                    reason: 'Family function',
                    status: 'pending',
                    appliedBy: { _id: 'u-leave-1', name: 'Priya Sharma' },
                    createdAt: todayKey,
                  },
                ],
                total: 1,
                pagination: { total: 1, page: 1, limit: 10, totalPages: 1 },
              },
            },
          };
        }
        return { data: { success: true, data: null } };
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <LeaveScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Leave Management');
    expect(texts).toContain('Apply Leave');
    expect(texts).toContain('Leave Overview');
    expect(texts).toContain('My Leave');
    expect(texts).toContain("Who's On Leave");
    expect(texts).not.toContain('Action');
    expect(texts).not.toContain('Pending Requests');
    expect(texts).not.toContain('All');
    expect(texts).toContain('Casual Leave');
    expect(texts).toContain('Family function');
    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.leaves.my,
      expect.any(Object),
    );
  });

  test('admin sees management KPIs and workforce tabs without self Apply Leave or My Leave', async () => {
    dispatchLeaveUser('admin', []);
    const todayKey = getLocalDateKey(new Date());

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.hrms.leaves.stats) {
        return {
          data: {
            success: true,
            data: {
              stats: {
                pending: 2,
                approved: 5,
                rejected: 1,
                currentlyOnLeave: 1,
                total: 8,
              },
            },
          },
        };
      }
      if (url === API_ENDPOINTS.hrms.leaves.base) {
        return {
          data: {
            success: true,
            data: {
              leaves: [
                {
                  _id: 'lv-wf-1',
                  employeeId: {
                    _id: 'emp-9',
                    firstName: 'Ananya',
                    lastName: 'Rao',
                    employeeId: 'EMP009',
                    positionId: { name: 'Nurse' },
                  },
                  appliedBy: { _id: 'u-other-9', name: 'Ananya Rao' },
                  leaveType: 'SICK',
                  startDate: todayKey,
                  endDate: todayKey,
                  totalDays: 1,
                  reason: 'Medical checkup',
                  status: 'pending',
                  createdAt: todayKey,
                },
              ],
              total: 1,
              pagination: { total: 1, page: 1, limit: 10, totalPages: 1 },
            },
          },
        };
      }
      return { data: { success: true, data: null } };
    });

    const patchSpy = jest
      .spyOn(apiClient, 'patch')
      .mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Leave request approved successfully',
          data: { leave: { _id: 'lv-wf-1', leaveType: 'SICK', startDate: todayKey, endDate: todayKey, status: 'approved' } },
        },
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <LeaveScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Pending Requests');
    expect(texts).toContain('Approved Leaves');
    expect(texts).toContain('Rejected Leaves');
    expect(texts).toContain('Currently On Leave');
    expect(texts).toContain('Leave Overview');
    expect(texts).toContain('Action');
    expect(texts).toContain('All');
    expect(texts).toContain('Pending (2)');
    expect(texts).not.toContain('Apply Leave');
    expect(texts).not.toContain('My Leave');
    expect(texts).toContain('Ananya Rao');

    const approveBtn = activeRenderer!.root.findByProps({
      testID: 'leave-approve-btn-lv-wf-1',
    });
    await ReactTestRenderer.act(async () => {
      approveBtn.props.onPress();
      await flushPromises();
    });

    const confirmApproveBtn = activeRenderer!.root.findByProps({
      testID: 'leave-approve-confirm-button',
    });
    await ReactTestRenderer.act(async () => {
      confirmApproveBtn.props.onPress();
      await flushPromises();
    });

    expect(patchSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.leaves.approve('lv-wf-1'),
    );
    expect(collectTexts(activeRenderer!)).toContain(
      'Leave request approved successfully',
    );
  });

  test('HR employee sees both My Leave and Workforce tabs with self-protection on own request', async () => {
    dispatchLeaveUser(
      'employee',
      [PERMISSIONS.LEAVE_VIEW_WORKFORCE, PERMISSIONS.LEAVE_APPROVE],
      ['core', 'hrms'],
      'u-hr-1',
    );
    const todayKey = getLocalDateKey(new Date());

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.hrms.leaves.stats) {
        return {
          data: {
            success: true,
            data: {
              stats: {
                pending: 2,
                approved: 0,
                rejected: 0,
                currentlyOnLeave: 0,
                total: 2,
              },
            },
          },
        };
      }
      if (url === API_ENDPOINTS.hrms.leaves.base) {
        return {
          data: {
            success: true,
            data: {
              leaves: [
                {
                  _id: 'lv-own',
                  employeeId: { _id: 'emp-hr', firstName: 'Priya', lastName: 'Sharma' },
                  appliedBy: { _id: 'u-hr-1', name: 'Priya Sharma' },
                  leaveType: 'CASUAL',
                  startDate: todayKey,
                  endDate: todayKey,
                  totalDays: 1,
                  reason: 'Personal errand',
                  status: 'pending',
                },
                {
                  _id: 'lv-peer',
                  employeeId: { _id: 'emp-peer', firstName: 'Ravi', lastName: 'Verma' },
                  appliedBy: { _id: 'u-peer-2', name: 'Ravi Verma' },
                  leaveType: 'ANNUAL',
                  startDate: todayKey,
                  endDate: todayKey,
                  totalDays: 1,
                  reason: 'Vacation',
                  status: 'pending',
                },
              ],
              total: 2,
              pagination: { total: 2, page: 1, limit: 10, totalPages: 1 },
            },
          },
        };
      }
      return { data: { success: true, data: { leaves: [], total: 0 } } };
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <LeaveScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Apply Leave');
    expect(texts).toContain('Leave Overview');
    expect(texts).toContain('Action');
    expect(texts).toContain('My Leave');

    const sectionTabs = activeRenderer!.root.findByProps({
      testID: 'leave-section-tabs',
    });
    await ReactTestRenderer.act(async () => {
      sectionTabs.props.onChange('action');
      await flushPromises();
    });

    const actionTexts = collectTexts(activeRenderer!);
    expect(actionTexts).toContain('All');
    expect(actionTexts).toContain('Pending (2)');

    expect(
      activeRenderer!.root.findAllByProps({ testID: 'leave-approve-btn-lv-own' }),
    ).toHaveLength(0);
    expect(
      activeRenderer!.root.findByProps({ testID: 'leave-approve-btn-lv-peer' }),
    ).toBeDefined();
  });

  test('employee submits Apply Leave with half-day selection and switches to Calendar tab', async () => {
    dispatchLeaveUser('employee', []);
    const todayKey = getLocalDateKey(new Date());

    jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: {
        success: true,
        data: {
          leaves: [
            {
              _id: 'lv-cal-1',
              employeeId: { firstName: 'Priya', lastName: 'Sharma', positionId: { name: 'Nurse' } },
              leaveType: 'CASUAL',
              startDate: todayKey,
              endDate: todayKey,
              totalDays: 0.5,
              isHalfDay: true,
              halfDaySession: 'FIRST_HALF',
              reason: 'Appointment',
              status: 'approved',
            },
          ],
          total: 1,
          pagination: { total: 1, page: 1, limit: 10, totalPages: 1 },
        },
      },
    });

    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Leave request submitted successfully',
          data: {
            leave: {
              _id: 'lv-new-1',
              leaveType: 'CASUAL',
              startDate: todayKey,
              endDate: todayKey,
              totalDays: 0.5,
              isHalfDay: true,
              halfDaySession: 'FIRST_HALF',
              reason: 'Dental visit',
              status: 'pending',
            },
          },
        },
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <LeaveScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const applyBtn = activeRenderer!.root.findByProps({
      testID: 'leave-apply-button',
    });
    await ReactTestRenderer.act(async () => {
      applyBtn.props.onPress();
      await flushPromises();
    });

    const dayTypeSelect = activeRenderer!.root.findByProps({
      testID: 'leave-apply-day-type-select',
    });
    await ReactTestRenderer.act(async () => {
      dayTypeSelect.props.onChange('HALF_DAY');
      await flushPromises();
    });

    expect(collectTexts(activeRenderer!)).toContain('0.5 Days');

    const reasonInput = activeRenderer!.root.findByProps({
      testID: 'leave-apply-reason-input',
    });
    await ReactTestRenderer.act(async () => {
      reasonInput.props.onChangeText('Dental visit');
      await flushPromises();
    });

    const submitBtn = activeRenderer!.root.findByProps({
      testID: 'leave-apply-submit-button',
    });
    await ReactTestRenderer.act(async () => {
      submitBtn.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.leaves.base, {
      leaveType: 'CASUAL',
      startDate: todayKey,
      endDate: todayKey,
      isHalfDay: true,
      halfDaySession: 'FIRST_HALF',
      totalDays: 0.5,
      reason: 'Dental visit',
    });
    expect(collectTexts(activeRenderer!)).toContain(
      'Leave request submitted successfully',
    );

    const overviewTabs = activeRenderer!.root.findByProps({
      testID: 'leave-overview-tabs',
    });
    await ReactTestRenderer.act(async () => {
      overviewTabs.props.onChange('calendar');
      await flushPromises();
    });

    const calTexts = collectTexts(activeRenderer!);
    expect(calTexts).toContain("Who's On Leave");
    expect(calTexts).toContain('Priya Sharma');
  });

  test("Who's On Leave merges employee's own leave with workforce leaves for HR managers", async () => {
    dispatchLeaveUser(
      'employee',
      [PERMISSIONS.LEAVE_VIEW_WORKFORCE],
      ['core', 'hrms'],
      'u-hr-cal',
    );
    const todayKey = getLocalDateKey(new Date());

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.hrms.leaves.stats) {
        return {
          data: {
            success: true,
            data: {
              stats: {
                pending: 1,
                approved: 1,
                rejected: 0,
                currentlyOnLeave: 2,
                total: 2,
              },
            },
          },
        };
      }
      if (url === API_ENDPOINTS.hrms.leaves.calendar) {
        return {
          data: {
            success: true,
            data: {
              leaves: [
                {
                  _id: 'lv-my-own',
                  employeeId: {
                    firstName: 'Priya',
                    lastName: 'Sharma',
                    positionId: { name: 'Nurse' },
                  },
                  leaveType: 'CASUAL',
                  startDate: todayKey,
                  endDate: todayKey,
                  totalDays: 1,
                  status: 'pending',
                },
                {
                  _id: 'lv-team-1',
                  employeeId: {
                    firstName: 'Arjun',
                    lastName: 'Mehta',
                    positionId: { name: 'Nurse' },
                  },
                  leaveType: 'SICK',
                  startDate: todayKey,
                  endDate: todayKey,
                  totalDays: 1,
                  status: 'approved',
                },
              ],
              total: 2,
            },
          },
        };
      }
      return { data: { success: true, data: null } };
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <LeaveScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const overviewTabs = activeRenderer!.root.findByProps({
      testID: 'leave-overview-tabs',
    });
    await ReactTestRenderer.act(async () => {
      overviewTabs.props.onChange('calendar');
      await flushPromises();
    });

    const calTexts = collectTexts(activeRenderer!);
    expect(calTexts).toContain('Priya Sharma');
    expect(calTexts).toContain('Arjun Mehta');
  });

  test("Who's On Leave shows future scheduled leaves when today has none and selects that date on press", async () => {
    dispatchLeaveUser('employee', [], ['core', 'hrms'], 'u-emp-future');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowKey = getLocalDateKey(tomorrow);

    const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: {
        success: true,
        data: {
          leaves: [
            {
              _id: 'lv-future-1',
              employeeId: {
                firstName: 'Anjali',
                lastName: 'Kirar',
                positionId: { name: 'Nurse' },
              },
              leaveType: 'CASUAL',
              startDate: tomorrowKey,
              endDate: tomorrowKey,
              totalDays: 1,
              status: 'approved',
            },
          ],
          total: 1,
        },
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <LeaveScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const overviewTabs = activeRenderer!.root.findByProps({
      testID: 'leave-overview-tabs',
    });
    await ReactTestRenderer.act(async () => {
      overviewTabs.props.onChange('calendar');
      await flushPromises();
    });

    const now = new Date();
    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.leaves.calendar,
      {
        params: {
          page: 1,
          limit: 200,
          month: now.getMonth() + 1,
          year: now.getFullYear(),
        },
      },
    );

    const calTexts = collectTexts(activeRenderer!);
    expect(calTexts).toContain('No one is on leave for this date.');
    expect(calTexts).toContain('SCHEDULED LEAVES (1)');
    expect(calTexts).toContain('Anjali Kirar');

    const scheduledCard = activeRenderer!.root.findByProps({
      testID: 'leave-scheduled-item-lv-future-1',
    });
    await ReactTestRenderer.act(async () => {
      scheduledCard.props.onPress();
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findByProps({
        testID: 'leave-whos-on-leave-list',
      }),
    ).toBeDefined();
  });

  test("Who's On Leave refetches with next month/year when user steps calendar month", async () => {
    dispatchLeaveUser('employee', [], ['core', 'hrms'], 'u-emp-month');
    const now = new Date();
    const nextMonthDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: {
        success: true,
        data: { leaves: [], total: 0 },
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <LeaveScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const overviewTabs = activeRenderer!.root.findByProps({
      testID: 'leave-overview-tabs',
    });
    await ReactTestRenderer.act(async () => {
      overviewTabs.props.onChange('calendar');
      await flushPromises();
    });

    const nextMonthBtn = activeRenderer!.root.findByProps({
      testID: 'leave-calendar-next-month',
    });
    await ReactTestRenderer.act(async () => {
      nextMonthBtn.props.onPress();
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.leaves.calendar,
      {
        params: {
          page: 1,
          limit: 200,
          month: nextMonthDate.getMonth() + 1,
          year: nextMonthDate.getFullYear(),
        },
      },
    );
  });

  test('My Leave passes status, month, and year filters to getMyLeaves', async () => {
    dispatchLeaveUser('employee', []);
    const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: {
        success: true,
        data: { leaves: [], total: 0, pagination: { total: 0, page: 1, limit: 10, totalPages: 1 } },
      },
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <LeaveScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const statusSelect = activeRenderer!.root.findByProps({
      testID: 'leave-status-filter-select',
    });
    const monthSelect = activeRenderer!.root.findByProps({
      testID: 'leave-month-filter-select',
    });

    await ReactTestRenderer.act(async () => {
      statusSelect.props.onChange('approved');
      await flushPromises();
    });
    await ReactTestRenderer.act(async () => {
      monthSelect.props.onChange('11');
      await flushPromises();
    });

    expect(getSpy).toHaveBeenLastCalledWith(API_ENDPOINTS.hrms.leaves.my, {
      params: expect.objectContaining({
        page: 1,
        status: 'approved',
        month: 11,
        year: new Date().getFullYear(),
      }),
    });
  });
});
