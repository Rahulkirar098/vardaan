import React from 'react';
import { Text } from 'react-native';
import { Provider } from 'react-redux';
import ReactTestRenderer from 'react-test-renderer';
import OverviewScreen from '../src/screen/main/overview';
import { store } from '../src/redux';
import { setAuthenticated, setUnauthenticated } from '../src/redux/reducer/auth';
import {
  apiClient,
  API_ENDPOINTS,
  type AuthUserRole,
} from '../src/services/api';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const flushPromises = () =>
  new Promise<void>(resolve => setImmediate(resolve));

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function expectedTime12h(isoString: string): string {
  const date = new Date(isoString);
  const rawHours = date.getHours();
  const minutes = pad2(date.getMinutes());
  const suffix = rawHours >= 12 ? 'PM' : 'AM';
  const hour12 = rawHours % 12 || 12;
  return `${pad2(hour12)}:${minutes} ${suffix}`;
}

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

function dispatchOverviewUser(
  role: AuthUserRole = 'employee',
  modules: readonly string[] = ['core', 'hrms'],
  permissions: readonly string[] = [
    'attendance.view_own',
    'roster.view_own',
    'leave.view_own',
  ],
) {
  store.dispatch(
    setAuthenticated({
      user: {
        id: 'u-10',
        name: 'Dr. Asha Patel',
        email: 'asha@vardaan.org',
        role,
        hospitalName: role === 'super_admin' ? undefined : 'Vardaan Care',
        positionName: role === 'employee' ? 'Senior Nurse' : 'Medical Officer',
        modules: [...modules],
        permissions: [...permissions],
      },
      accessToken: 'overview-jwt-token',
    }),
  );
}

describe('OverviewScreen', () => {
  let activeRenderer: ReactTestRenderer.ReactTestRenderer | undefined;

  afterEach(async () => {
    if (activeRenderer) {
      const rendererToUnmount = activeRenderer;
      activeRenderer = undefined;
      await ReactTestRenderer.act(async () => {
        rendererToUnmount.unmount();
        await flushPromises();
      });
    }
    jest.useRealTimers();
    jest.restoreAllMocks();
    store.dispatch(setUnauthenticated());
  });

  test('renders all 5 overview cards for employee with HRMS access and filters leaves to current month', async () => {
    dispatchOverviewUser('employee', ['core', 'hrms']);

    const now = new Date();
    const todayKey = toLocalDateKey(now);
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const prevMonthYear = currentMonth === 1 ? currentYear - 1 : currentYear;
    const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const prevMonthIso = `${prevMonthYear}-${pad2(prevMonth)}-10T00:00:00.000Z`;
    const curMonthStartIso = `${currentYear}-${pad2(currentMonth)}-05T00:00:00.000Z`;
    const curMonthEndIso = `${currentYear}-${pad2(currentMonth)}-06T00:00:00.000Z`;

    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.hrms.attendance.today) {
          return { data: { success: true, data: null } };
        }
        if (url === API_ENDPOINTS.hrms.attendance.myRegularizations) {
          return {
            data: {
              success: true,
              data: [
                {
                  _id: 'reg-1',
                  requestedStatus: 'PRESENT',
                  status: 'PENDING',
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
                present: 18,
                halfDay: 2,
                absent: 1,
                workingDays: 21,
                totalRecords: 21,
                totalWorkingMinutes: 9030,
                averageWorkingHoursPerDay: '7.2',
              },
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.roster.myRoster) {
          return {
            data: {
              success: true,
              data: [
                {
                  _id: 'duty-1',
                  date: todayKey,
                  dutyArea: 'ICU Ward B',
                  shiftTitle: 'Morning Shift',
                  startTime: '08:00',
                  endTime: '16:00',
                  rosterTitle: 'April Critical Care Roster',
                  notes: 'Handover at 07:50 AM',
                },
              ],
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.leaves.my) {
          return {
            data: {
              success: true,
              data: {
                leaves: [
                  {
                    _id: 'lv-1',
                    leaveType: 'Casual Leave',
                    startDate: curMonthStartIso,
                    endDate: curMonthEndIso,
                    totalDays: 2,
                    status: 'APPROVED',
                  },
                  {
                    _id: 'lv-2',
                    leaveType: 'Sick Leave',
                    startDate: curMonthStartIso,
                    endDate: curMonthStartIso,
                    totalDays: 1,
                    status: 'PENDING',
                  },
                  {
                    _id: 'lv-old',
                    leaveType: 'Old Month Leave',
                    startDate: prevMonthIso,
                    endDate: prevMonthIso,
                    totalDays: 1,
                    status: 'REJECTED',
                  },
                ],
                total: 3,
                page: 1,
                limit: 50,
              },
            },
          };
        }
        throw new Error(`Unexpected GET ${url}`);
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <OverviewScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.attendance.today, {
      params: { dateStr: todayKey },
    });
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.attendance.stats, {
      params: { month: currentMonth, year: currentYear },
    });
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.roster.myRoster, {
      params: { tab: 'current' },
    });
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.leaves.my, {
      params: { month: currentMonth, year: currentYear, limit: 100 },
    });

    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-welcome-card' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-attendance-card' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-roster-card' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-monthly-attendance-card',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-monthly-leave-card',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'overview-workspace-card',
      }).length,
    ).toBe(0);

    const texts = collectTexts(activeRenderer!);
    expect(
      texts.some(t => /^Good (morning|afternoon|evening), Dr\. Asha Patel$/.test(t)),
    ).toBe(true);
    expect(texts).toContain('Vardaan Care • Senior Nurse');
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-quick-regularizations',
      }),
    ).toBeDefined();
    expect(texts).toContain('Not Checked In');
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-working-timer' })
        .props.children,
    ).toBe('00h 00m 00s');

    // Roster today
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-roster-today' }),
    ).toBeDefined();
    expect(texts).toContain('ICU Ward B');
    expect(texts).toContain('Morning Shift (08:00 AM – 04:00 PM)');
    expect(texts).toContain('April Critical Care Roster');
    expect(texts).toContain('Notes: Handover at 07:50 AM');

    // Monthly attendance stats
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-month-present' })
        .props.children,
    ).toBe('18');
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-month-halfday' })
        .props.children,
    ).toBe('2');
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-month-absent' }).props
        .children,
    ).toBe('1');
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-month-working-days',
      }).props.children,
    ).toBe('21');
    expect(texts).toContain('Total Hours: 150h 30m');
    expect(texts).toContain('Avg / Day: 7.2h');

    // Monthly leave stats
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-leave-total' }).props
        .children,
    ).toBe('2');
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-leave-approved' })
        .props.children,
    ).toBe('1');
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-leave-pending' })
        .props.children,
    ).toBe('1');
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-leave-rejected' })
        .props.children,
    ).toBe('0');
    expect(texts).toContain('Casual Leave');
    expect(texts).toContain('Sick Leave');
    expect(texts).not.toContain('Old Month Leave');
  });

  test('renders hospital overview KPIs, operational graphs, and module cards for admin role', async () => {
    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.hospital.overview) {
          return {
            data: {
              success: true,
              data: {
                hospital: { _id: 'h-1', name: 'Vardaan Care', code: 'VC01' },
                stats: {
                  totalEmployees: 24,
                  activeEmployees: 22,
                  todayAttendance: 19,
                  onLeaveTodayCount: 1,
                  pendingLeaves: 3,
                  todayRosterAssigned: 16,
                  pendingRegularizations: 2,
                },
                workforceByPosition: [
                  { position: 'Nurse', count: 14 },
                  { position: 'Doctor', count: 8 },
                ],
                queues: {
                  pendingLeaveRequests: [
                    {
                      _id: 'lv-q-1',
                      employeeId: { firstName: 'Anjali', lastName: 'Kirar' },
                      leaveType: 'CASUAL',
                      startDate: '2026-12-24',
                      endDate: '2026-12-25',
                      totalDays: 2,
                      status: 'pending',
                    },
                  ],
                  pendingRegularizationRequests: [],
                  onLeaveToday: [],
                  todayRosterShifts: [],
                },
              },
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.employees.base) {
          return {
            data: {
              success: true,
              data: {
                employees: [
                  { _id: 'e-1', positionId: { _id: 'p-1', name: 'Nurse' } },
                  { _id: 'e-2', positionId: { _id: 'p-1', name: 'Nurse' } },
                  { _id: 'e-3', positionId: { _id: 'p-2', name: 'Doctor' } },
                ],
              },
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.attendance.stats) {
          return {
            data: {
              success: true,
              data: { present: 15, halfDay: 2, absent: 2 },
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.leaves.stats) {
          return {
            data: {
              success: true,
              data: {
                stats: { pending: 3, approved: 8, rejected: 1, total: 12 },
              },
            },
          };
        }
        throw new Error(`Unexpected GET ${url}`);
      });

    dispatchOverviewUser('admin', ['core', 'hrms'], []);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <OverviewScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const now = new Date();
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hospital.overview, {
      params: { month: now.getMonth() + 1, year: now.getFullYear() },
    });
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-welcome-card' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-admin-view' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-kpi-active-staff' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-kpi-today-attendance',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-kpi-on-leave-today',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-kpi-needs-action',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-queue-leaves' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-queue-regularizations',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-queue-on-leave-today',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-queue-today-roster',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-workforce-graph' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-attendance-graph' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-leave-graph' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'overview-attendance-card',
      }).length,
    ).toBe(0);
    expect(
      activeRenderer!.root.findAllByProps({ testID: 'overview-roster-card' })
        .length,
    ).toBe(0);

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('22');
    expect(texts).toContain('19');
    expect(texts).toContain('Anjali Kirar');
    expect(texts).toContain('Nurse');
    expect(texts).toContain('Doctor');
  });

  test('renders platform KPIs and recent hospitals for super_admin role', async () => {
    const getSpy = jest
      .spyOn(apiClient, 'get')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.superAdmin.hospitals) {
          return {
            data: {
              success: true,
              data: [
                {
                  _id: 'hosp-1',
                  name: 'Apex Heart Center',
                  code: 'APEX01',
                  status: 'active',
                  address: { city: 'Mumbai', state: 'MH' },
                  createdBy: { name: 'Dr. Mehta', email: 'mehta@apex.org' },
                  createdAt: '2026-10-01T00:00:00.000Z',
                },
                {
                  _id: 'hosp-2',
                  name: 'City Trauma Care',
                  code: 'CITY02',
                  status: 'pending',
                  address: { city: 'Pune', state: 'MH' },
                  createdBy: { name: 'Anita Rao', email: 'anita@city.org' },
                  createdAt: '2026-10-05T00:00:00.000Z',
                },
              ],
            },
          };
        }
        throw new Error(`Unexpected GET ${url}`);
      });

    dispatchOverviewUser('super_admin', ['core'], []);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <OverviewScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.superAdmin.hospitals,
      undefined,
    );
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-superadmin-view' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-kpi-total-hospitals',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-kpi-active-hospitals',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-kpi-pending-hospitals',
      }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-recent-hospitals-card',
      }),
    ).toBeDefined();

    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Apex Heart Center');
    expect(texts).toContain('City Trauma Care');
  });

  test('hides HRMS overview cards and skips API calls when employee lacks hrms module', async () => {
    const getSpy = jest.spyOn(apiClient, 'get');
    dispatchOverviewUser('employee', ['core']);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <OverviewScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(getSpy).not.toHaveBeenCalled();
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-welcome-card' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'overview-attendance-card',
      }).length,
    ).toBe(0);
    expect(
      activeRenderer!.root.findAllByProps({ testID: 'overview-roster-card' })
        .length,
    ).toBe(0);
  });

  test('runs live working timer every second when checked in and formats 12h check-in time', async () => {
    jest.useFakeTimers({ doNotFake: ['setImmediate', 'nextTick'] });
    const fixedNow = new Date(2026, 3, 15, 10, 30, 10);
    jest.setSystemTime(fixedNow);

    dispatchOverviewUser('employee', ['core', 'hrms']);

    const checkInIso = new Date(fixedNow.getTime() - 3_610_000).toISOString();

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.hrms.attendance.today) {
        return {
          data: {
            success: true,
            data: {
              _id: 'att-1',
              status: 'PRESENT',
              checkIn: checkInIso,
              checkOut: null,
            },
          },
        };
      }
      if (url === API_ENDPOINTS.hrms.attendance.myRegularizations) {
        return { data: { success: true, data: [] } };
      }
      if (url === API_ENDPOINTS.hrms.attendance.stats) {
        return { data: { success: true, data: null } };
      }
      if (url === API_ENDPOINTS.hrms.roster.myRoster) {
        return { data: { success: true, data: [] } };
      }
      if (url === API_ENDPOINTS.hrms.leaves.my) {
        return {
          data: {
            success: true,
            data: { leaves: [], total: 0, page: 1, limit: 50 },
          },
        };
      }
      throw new Error(`Unexpected GET ${url}`);
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <OverviewScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-working-timer' })
        .props.children,
    ).toBe('01h 00m 10s');
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-checkin-time' })
        .props.children,
    ).toBe(expectedTime12h(checkInIso));
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-checkout-time' })
        .props.children,
    ).toBe('—');
    expect(collectTexts(activeRenderer!)).toContain('TIMER RUNNING');
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-checkout-button' }),
    ).toBeDefined();

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(5000);
    });

    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-working-timer' })
        .props.children,
    ).toBe('01h 00m 15s');
  });

  test('checks in and checks out via attendance API endpoints', async () => {
    dispatchOverviewUser('employee', ['core', 'hrms']);

    const todayKey = toLocalDateKey(new Date());
    const checkInIso = new Date(Date.now() - 120_000).toISOString();
    const checkOutIso = new Date().toISOString();

    let currentAttendance: Record<string, unknown> | null = null;

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.hrms.attendance.today) {
        return { data: { success: true, data: currentAttendance } };
      }
      if (url === API_ENDPOINTS.hrms.attendance.myRegularizations) {
        return { data: { success: true, data: [] } };
      }
      if (url === API_ENDPOINTS.hrms.attendance.stats) {
        return { data: { success: true, data: null } };
      }
      if (url === API_ENDPOINTS.hrms.roster.myRoster) {
        return { data: { success: true, data: [] } };
      }
      if (url === API_ENDPOINTS.hrms.leaves.my) {
        return {
          data: {
            success: true,
            data: { leaves: [], total: 0, page: 1, limit: 50 },
          },
        };
      }
      throw new Error(`Unexpected GET ${url}`);
    });

    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockImplementation(async url => {
        if (url === API_ENDPOINTS.hrms.attendance.checkIn) {
          currentAttendance = {
            _id: 'att-live',
            status: 'PRESENT',
            checkIn: checkInIso,
            checkOut: null,
          };
          return {
            data: {
              success: true,
              message: 'Checked in successfully.',
              data: currentAttendance,
            },
          };
        }
        if (url === API_ENDPOINTS.hrms.attendance.checkOut) {
          currentAttendance = {
            _id: 'att-live',
            status: 'CHECKED_OUT',
            checkIn: checkInIso,
            checkOut: checkOutIso,
            workingMinutes: 2,
          };
          return {
            data: {
              success: true,
              message: 'Checked out successfully.',
              data: currentAttendance,
            },
          };
        }
        throw new Error(`Unexpected POST ${url}`);
      });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <OverviewScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const checkInButton = activeRenderer!.root.findByProps({
      testID: 'overview-checkin-button',
    });

    await ReactTestRenderer.act(async () => {
      checkInButton.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.attendance.checkIn,
      { dateStr: todayKey },
    );
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-attendance-feedback-success',
      }),
    ).toBeDefined();

    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'overview-working-duration',
      }).length,
    ).toBe(0);

    const checkOutButton = activeRenderer!.root.findByProps({
      testID: 'overview-checkout-button',
    });

    await ReactTestRenderer.act(async () => {
      checkOutButton.props.onPress();
      await flushPromises();
    });

    const confirmCheckOutBtn = activeRenderer!.root.findByProps({
      testID: 'overview-checkout-confirm-dialog-confirm',
    });

    await ReactTestRenderer.act(async () => {
      confirmCheckOutBtn.props.onPress();
      await flushPromises();
    });

    expect(postSpy).toHaveBeenCalledWith(
      API_ENDPOINTS.hrms.attendance.checkOut,
      { dateStr: todayKey },
    );
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-checkout-time' })
        .props.children,
    ).toBe(expectedTime12h(checkOutIso));
    expect(
      activeRenderer!.root.findByProps({
        testID: 'overview-working-duration',
      }).props.children,
    ).toBe('0h 02m');
    expect(
      activeRenderer!.root.findAllByProps({
        testID: 'overview-checkout-button',
      }).length,
    ).toBe(0);
    expect(collectTexts(activeRenderer!)).toContain('TOTAL WORKING TIME');
    expect(collectTexts(activeRenderer!)).toContain('Working Duration');
  });

  test('renders upcoming roster duty and empty leave state when applicable', async () => {
    dispatchOverviewUser('employee', ['core', 'hrms']);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowKey = toLocalDateKey(tomorrow);

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.hrms.attendance.today) {
        return { data: { success: true, data: null } };
      }
      if (url === API_ENDPOINTS.hrms.attendance.myRegularizations) {
        return { data: { success: true, data: [] } };
      }
      if (url === API_ENDPOINTS.hrms.attendance.stats) {
        return { data: { success: true, data: null } };
      }
      if (url === API_ENDPOINTS.hrms.roster.myRoster) {
        return {
          data: {
            success: true,
            data: [
              {
                _id: 'duty-next',
                date: tomorrowKey,
                dutyArea: 'Emergency Triage',
                shiftTitle: 'Night Shift',
                startTime: '20:00',
                endTime: '06:00',
              },
            ],
          },
        };
      }
      if (url === API_ENDPOINTS.hrms.leaves.my) {
        return {
          data: {
            success: true,
            data: { leaves: [], total: 0, page: 1, limit: 50 },
          },
        };
      }
      throw new Error(`Unexpected GET ${url}`);
    });

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <OverviewScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-roster-upcoming' }),
    ).toBeDefined();
    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-leave-empty' }),
    ).toBeDefined();
    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('No duty scheduled for today.');
    expect(texts).toContain('Night Shift (08:00 PM – 06:00 AM)');
    expect(texts).toContain('No leaves applied this month.');
  });

  test('refetches hospital overview and graph stats when admin changes month filter', async () => {
    const now = new Date();
    const curYear = now.getFullYear();

    const getSpy = jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.hospital.overview) {
        return {
          data: {
            success: true,
            data: {
              hospital: { _id: 'h-1', name: 'Vardaan Care', code: 'VC01' },
              stats: {
                totalEmployees: 10,
                activeEmployees: 10,
                monthlyAttendance: 45,
                monthlyRosterAssigned: 30,
                monthlyPendingLeaves: 1,
                monthlyPendingRegularizations: 2,
              },
            },
          },
        };
      }
      if (url === API_ENDPOINTS.hrms.employees.base) {
        return { data: { success: true, data: { employees: [] } } };
      }
      if (url === API_ENDPOINTS.hrms.attendance.stats) {
        return { data: { success: true, data: { present: 20, halfDay: 1, absent: 2 } } };
      }
      if (url === API_ENDPOINTS.hrms.leaves.stats) {
        return {
          data: {
            success: true,
            data: { stats: { pending: 1, approved: 4, rejected: 0, total: 5 } },
          },
        };
      }
      return { data: { success: true, data: [] } };
    });

    dispatchOverviewUser('admin', ['core', 'hrms'], []);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <OverviewScreen />
        </Provider>,
      );
      await flushPromises();
    });

    const monthSelect = activeRenderer!.root.findByProps({
      testID: 'overview-month-select',
    });
    await ReactTestRenderer.act(async () => {
      monthSelect.props.onChange('11');
      await flushPromises();
    });

    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hospital.overview, {
      params: { month: 11, year: curYear },
    });
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.attendance.stats, {
      params: { scope: 'hospital', month: 11, year: curYear },
    });
    expect(getSpy).toHaveBeenCalledWith(API_ENDPOINTS.hrms.leaves.stats, {
      params: { month: 11, year: curYear },
    });
    expect(collectTexts(activeRenderer!)).toContain(
      `Dashboard Period: November ${curYear}`,
    );
  });

  test('MonthlyLeaveCard filters UTC ISO bounds strictly within selected month and humanizes leaveType codes', async () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const prevMonthDate = new Date(year, month - 2, 28);
    const prevYear = prevMonthDate.getFullYear();
    const prevMonth = String(prevMonthDate.getMonth() + 1).padStart(2, '0');
    const curMonth = String(month).padStart(2, '0');
    const lastDayNum = new Date(year, month, 0).getDate();
    const lastDayStr = String(lastDayNum).padStart(2, '0');

    jest.spyOn(apiClient, 'get').mockImplementation(async url => {
      if (url === API_ENDPOINTS.hrms.attendance.today) {
        return { data: { success: true, data: { attendance: null } } };
      }
      if (url === API_ENDPOINTS.hrms.attendance.stats) {
        return { data: { success: true, data: { present: 0, late: 0, halfDay: 0, onLeave: 0 } } };
      }
      if (url === API_ENDPOINTS.hrms.roster.myRoster) {
        return { data: { success: true, data: [] } };
      }
      if (url === API_ENDPOINTS.hrms.leaves.my) {
        return {
          data: {
            success: true,
            data: {
              leaves: [
                {
                  _id: 'lv-u1',
                  leaveType: 'CASUAL',
                  startDate: `${year}-${curMonth}-${lastDayStr}T00:00:00.000Z`,
                  endDate: `${year}-${curMonth}-${lastDayStr}T23:59:59.999Z`,
                  totalDays: 1,
                  status: 'approved',
                },
                {
                  _id: 'lv-u2',
                  leaveType: 'SICK',
                  startDate: `${year}-${curMonth}-02T00:00:00.000Z`,
                  endDate: `${year}-${curMonth}-02T23:59:59.999Z`,
                  totalDays: 1,
                  status: 'pending',
                },
                {
                  _id: 'lv-u3',
                  leaveType: 'ANNUAL',
                  startDate: `${year}-${curMonth}-03T00:00:00.000Z`,
                  endDate: `${year}-${curMonth}-03T23:59:59.999Z`,
                  totalDays: 1,
                  status: 'approved',
                },
                {
                  _id: 'lv-u4',
                  leaveType: 'EMERGENCY',
                  startDate: `${year}-${curMonth}-04T00:00:00.000Z`,
                  endDate: `${year}-${curMonth}-04T23:59:59.999Z`,
                  totalDays: 1,
                  status: 'rejected',
                },
                {
                  _id: 'lv-u5',
                  leaveType: 'UNPAID',
                  startDate: `${year}-${curMonth}-05T00:00:00.000Z`,
                  endDate: `${year}-${curMonth}-05T23:59:59.999Z`,
                  totalDays: 1,
                  status: 'approved',
                },
                {
                  _id: 'lv-prev-leak',
                  leaveType: 'CASUAL',
                  startDate: `${prevYear}-${prevMonth}-28T23:59:59.999Z`,
                  endDate: `${prevYear}-${prevMonth}-28T23:59:59.999Z`,
                  totalDays: 1,
                  status: 'approved',
                },
              ],
              total: 6,
            },
          },
        };
      }
      return { data: { success: true, data: {} } };
    });

    dispatchOverviewUser('employee', ['core', 'hrms'], [
      'attendance.read_own',
      'leave.view_own',
      'roster.view_own',
    ]);

    await ReactTestRenderer.act(async () => {
      activeRenderer = ReactTestRenderer.create(
        <Provider store={store}>
          <OverviewScreen />
        </Provider>,
      );
      await flushPromises();
    });

    expect(
      activeRenderer!.root.findByProps({ testID: 'overview-leave-total' }).props
        .children,
    ).toBe('5');
    const texts = collectTexts(activeRenderer!);
    expect(texts).toContain('Casual Leave');
    expect(texts).not.toContain('CASUAL');
    expect(texts).toContain('+2 more leaves this month');
  });
});
