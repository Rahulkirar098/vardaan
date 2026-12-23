import { useCallback, useMemo, useRef, useState } from 'react';
import {
  attendanceService,
  employeeService,
  hospitalService,
  leaveService,
  normalizeApiError,
  rosterService,
} from '../../../services/api';
import { useSnackbar } from '../../../theme/useSnackbar';
import { useFocusRefetch } from '../../../utils';
import { getTodayDateStr, MONTHS_LONG } from '../../../utils/date';
import { hasPermission, PERMISSIONS } from '../../../utils/permissions';
import { AdminOverviewView, EmployeeOverviewView } from './components';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const getUserRoleFromStorage = () => {
  const storedRole = localStorage.getItem('role');
  if (storedRole) return storedRole;
  const token = localStorage.getItem('token');
  if (token) {
    try {
      const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      return payload.role || 'employee';
    } catch {
      return 'employee';
    }
  }
  return 'employee';
};

const DEFAULT_STATS = {
  totalEmployees: 0,
  activeEmployees: 0,
  pendingLeaves: 0,
  onLeaveTodayCount: 0,
  todayAttendance: 0,
  todayRosterAssigned: 0,
  pendingRegularizations: 0,
  monthlyAttendance: 0,
  monthlyRosterAssigned: 0,
  monthlyPendingLeaves: 0,
  monthlyPendingRegularizations: 0,
};

const DEFAULT_QUEUES = {
  pendingLeaveRequests: [],
  pendingRegularizationRequests: [],
  onLeaveToday: [],
  todayRosterShifts: [],
};

const DEFAULT_MONTHLY_ATTENDANCE = {
  present: 0,
  halfDay: 0,
  absent: 0,
  workingDays: 0,
  totalRecords: 0,
  totalWorkingMinutes: 0,
  averageWorkingHoursPerDay: '0.0',
};

const OverviewPage = () => {
  const userRole = getUserRoleFromStorage();
  const userName = localStorage.getItem('userName') || 'User';

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [hospital, setHospital] = useState(null);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [queues, setQueues] = useState(DEFAULT_QUEUES);
  const [monthlyAttendance, setMonthlyAttendance] = useState(
    DEFAULT_MONTHLY_ATTENDANCE,
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const hasLoadedRef = useRef(false);

  const [todayAttendanceState, setTodayAttendanceState] = useState(null);
  const [todayRosterDuty, setTodayRosterDuty] = useState(null);
  const [upcomingDuties, setUpcomingDuties] = useState([]);
  const [myLeaves, setMyLeaves] = useState([]);
  const [myRegularizations, setMyRegularizations] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);
  const { showSnackbar: showSnack } = useSnackbar();

  const hasHrmsModule = useMemo(() => {
    try {
      const raw = localStorage.getItem('modules');
      if (!raw) return true;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.includes('hrms') : true;
    } catch {
      return true;
    }
  }, []);

  const canViewTodayAttendance =
    userRole === 'employee' &&
    hasHrmsModule &&
    hasPermission(PERMISSIONS.ATTENDANCE_VIEW_OWN);
  const canViewMyRoster =
    userRole === 'employee' &&
    hasHrmsModule &&
    (hasPermission(PERMISSIONS.ROSTER_VIEW_OWN) ||
      hasPermission(PERMISSIONS.ROSTER_VIEW) ||
      hasPermission(PERMISSIONS.ROSTER_MANAGE));
  const canViewMyLeaves =
    userRole === 'employee' &&
    hasHrmsModule &&
    (hasPermission(PERMISSIONS.LEAVE_VIEW_OWN) ||
      hasPermission(PERMISSIONS.LEAVE_APPLY) ||
      hasPermission(PERMISSIONS.LEAVE_VIEW) ||
      hasPermission(PERMISSIONS.LEAVE_MANAGE));

  const canManageRoster = hasPermission(PERMISSIONS.ROSTER_MANAGE);
  const canViewRoster = hasPermission(PERMISSIONS.ROSTER_VIEW) || canManageRoster;
  const canViewLeaves =
    hasPermission(PERMISSIONS.LEAVE_VIEW) ||
    hasPermission(PERMISSIONS.LEAVE_VIEW_WORKFORCE) ||
    userRole === 'admin';
  const canViewAttendance =
    hasPermission(PERMISSIONS.ATTENDANCE_VIEW) ||
    hasPermission(PERMISSIONS.ATTENDANCE_VIEW_WORKFORCE) ||
    userRole === 'admin';

  const canViewWorkforceGraph = hasPermission(PERMISSIONS.EMPLOYEE_VIEW);
  const canViewAttendanceGraph = hasPermission(PERMISSIONS.ATTENDANCE_VIEW);
  const canViewLeaveGraph = hasPermission(PERMISSIONS.LEAVE_VIEW);

  const [workforceGraphData, setWorkforceGraphData] = useState([]);
  const [attendanceGraphData, setAttendanceGraphData] = useState(null);
  const [leaveGraphData, setLeaveGraphData] = useState(null);

  const fetchOverview = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else if (!hasLoadedRef.current) {
          setLoading(true);
        }
        setError('');

        if (userRole === 'admin') {
          const res = await hospitalService.getHospitalOverview({
            month: selectedMonth,
            year: selectedYear,
          });
          const data = res?.data || {};
          setHospital(data.hospital || null);
          setStats(data.stats || DEFAULT_STATS);
          setQueues(data.queues || DEFAULT_QUEUES);
          if (Array.isArray(data.workforceByPosition)) {
            setWorkforceGraphData(data.workforceByPosition);
          }
        } else {
          const todayDateKey = getTodayDateStr();
          const [attRes, monthStatsRes, rosterRes, leaveRes, regRes] =
            await Promise.allSettled([
              canViewTodayAttendance
                ? attendanceService.getTodayAttendance(todayDateKey)
                : Promise.resolve(null),
              canViewTodayAttendance
                ? attendanceService.getAttendanceStats({
                    month: selectedMonth,
                    year: selectedYear,
                  })
                : Promise.resolve(null),
              canViewMyRoster
                ? rosterService.getMyRoster('current')
                : Promise.resolve(null),
              canViewMyLeaves
                ? leaveService.getMyLeaves({
                    month: selectedMonth,
                    year: selectedYear,
                    limit: 100,
                  })
                : Promise.resolve(null),
              canViewTodayAttendance
                ? attendanceService.getMyRegularizations({
                    month: selectedMonth,
                    year: selectedYear,
                  })
                : Promise.resolve(null),
            ]);

          if (attRes.status === 'fulfilled' && attRes.value) {
            setTodayAttendanceState(attRes.value?.data || attRes.value || null);
          }

          if (monthStatsRes.status === 'fulfilled' && monthStatsRes.value?.data) {
            setMonthlyAttendance({
              ...DEFAULT_MONTHLY_ATTENDANCE,
              ...monthStatsRes.value.data,
            });
          } else if (monthStatsRes.status === 'fulfilled') {
            setMonthlyAttendance(DEFAULT_MONTHLY_ATTENDANCE);
          }

          if (rosterRes.status === 'fulfilled' && rosterRes.value) {
            const assignments = rosterRes.value?.data || rosterRes.value || [];
            const todayStr = getTodayDateStr();
            const sortedList = Array.isArray(assignments)
              ? [...assignments]
                  .filter((ass) => {
                    const d = ass.date ? getTodayDateStr(ass.date) : '';
                    return d >= todayStr;
                  })
                  .sort((a, b) => {
                    const da = a.date ? getTodayDateStr(a.date) : '';
                    const db = b.date ? getTodayDateStr(b.date) : '';
                    return da.localeCompare(db) || String(a.startTime || '').localeCompare(String(b.startTime || ''));
                  })
              : [];
            const todayDuty =
              sortedList.find((ass) => {
                const d = ass.date ? getTodayDateStr(ass.date) : '';
                return d === todayStr;
              }) || null;
            setTodayRosterDuty(todayDuty);
            setUpcomingDuties(sortedList.slice(0, 5));
          }

          if (leaveRes.status === 'fulfilled' && leaveRes.value) {
            const lData = leaveRes.value?.data?.leaves || leaveRes.value?.data || [];
            setMyLeaves(Array.isArray(lData) ? lData : []);
          }

          if (regRes.status === 'fulfilled' && regRes.value) {
            const rData = regRes.value?.data || regRes.value || [];
            setMyRegularizations(Array.isArray(rData) ? rData : []);
          }
        }

        const graphPromises = [];

        if (userRole !== 'admin' && canViewWorkforceGraph) {
          graphPromises.push(
            employeeService
              .listEmployees({ limit: 100 })
              .then((res) => {
                const empList =
                  res?.data?.employees ||
                  (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
                const counts = {};
                if (Array.isArray(empList)) {
                  empList.forEach((emp) => {
                    const posName =
                      (typeof emp.positionId === 'object' && emp.positionId?.name) ||
                      emp.position?.name ||
                      emp.position ||
                      emp.designation ||
                      (emp.role ? String(emp.role).toUpperCase() : 'Staff');
                    counts[posName] = (counts[posName] || 0) + 1;
                  });
                }
                const formatted = Object.keys(counts)
                  .map((pos) => ({ position: pos, count: counts[pos] }))
                  .sort((a, b) => b.count - a.count);
                setWorkforceGraphData(formatted);
              })
              .catch(() => {})
          );
        }

        if (canViewAttendanceGraph) {
          graphPromises.push(
            attendanceService
              .getAttendanceStats({
                scope: 'hospital',
                month: selectedMonth,
                year: selectedYear,
              })
              .then((res) => {
                const data = res?.data || res || {};
                setAttendanceGraphData({
                  present: data.present || 0,
                  late: data.halfDay || data.late || 0,
                  absent: data.absent || 0,
                  total:
                    (data.present || 0) + (data.halfDay || data.late || 0) + (data.absent || 0),
                });
              })
              .catch(() => {})
          );
        }

        if (canViewLeaveGraph) {
          graphPromises.push(
            leaveService
              .getLeaveStats({
                month: selectedMonth,
                year: selectedYear,
              })
              .then((res) => {
                const data = res?.data?.stats || res?.data || res || {};
                setLeaveGraphData({
                  pending: data.pending || 0,
                  approved: data.approved || 0,
                  rejected: data.rejected || 0,
                  currentlyOnLeave: data.currentlyOnLeave || 0,
                  total: data.total || 0,
                });
              })
              .catch(() => {})
          );
        }

        await Promise.allSettled(graphPromises);
        hasLoadedRef.current = true;
      } catch (err) {
        console.error('Dashboard Overview Error:', err);
        setError(normalizeApiError(err).message || 'Unable to load dashboard metrics.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      userRole,
      selectedMonth,
      selectedYear,
      canViewTodayAttendance,
      canViewMyRoster,
      canViewMyLeaves,
      canViewWorkforceGraph,
      canViewAttendanceGraph,
      canViewLeaveGraph,
    ]
  );

  const refetchOverview = useCallback(() => {
    fetchOverview(false);
  }, [fetchOverview]);

  useFocusRefetch(refetchOverview);

  const handleAttendanceAction = useCallback(
    async (action, payload = {}) => {
      try {
        setActionLoading(true);
        const dateStr = getTodayDateStr();
        const requestBody = {
          dateStr,
          ...(payload?.notes ? { notes: payload.notes } : {}),
        };
        const res =
          action === 'in'
            ? await attendanceService.checkIn(requestBody)
            : await attendanceService.checkOut(requestBody);
        const attData = res?.data || res;
        if (attData) setTodayAttendanceState(attData);
        showSnack(
          action === 'in' ? 'Checked in successfully' : 'Checked out successfully',
          'success'
        );
        await fetchOverview();
      } catch (err) {
        const normalized = normalizeApiError(err);
        console.error(`Check ${action} error:`, err);
        showSnack(normalized.message || `Check ${action} failed`, 'error');
        if (normalized.statusCode === 400 || normalized.statusCode === 409) {
          await fetchOverview();
        }
      } finally {
        setActionLoading(false);
      }
    },
    [fetchOverview, showSnack]
  );

  const handleCheckIn = useCallback(
    (payload) => handleAttendanceAction('in', payload),
    [handleAttendanceAction]
  );
  const handleCheckOut = useCallback(
    (payload) => handleAttendanceAction('out', payload),
    [handleAttendanceAction]
  );

  const pendingLeavesCount = useMemo(
    () => myLeaves.filter((l) => (l.status || '').toUpperCase() === 'PENDING').length,
    [myLeaves]
  );

  const pendingRegsCount = useMemo(
    () =>
      myRegularizations.filter((r) => (r.status || '').toUpperCase() === 'PENDING').length,
    [myRegularizations]
  );

  const greeting = getGreeting();
  const monthLabel = `${MONTHS_LONG[selectedMonth - 1]} ${selectedYear}`;
  const isCurrentMonth =
    selectedMonth === currentMonth && selectedYear === currentYear;

  const handleResetCurrentMonth = useCallback(() => {
    setSelectedMonth(currentMonth);
    setSelectedYear(currentYear);
  }, [currentMonth, currentYear]);

  if (userRole === 'employee') {
    return (
      <EmployeeOverviewView
        greeting={greeting}
        userName={userName}
        loading={loading}
        refreshing={refreshing}
        error={error}
        onRetry={() => fetchOverview(false)}
        onRefresh={() => fetchOverview(true)}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        monthLabel={monthLabel}
        isCurrentMonth={isCurrentMonth}
        onChangeMonth={setSelectedMonth}
        onChangeYear={setSelectedYear}
        onResetCurrentMonth={handleResetCurrentMonth}
        canViewTodayAttendance={canViewTodayAttendance}
        canViewMyRoster={canViewMyRoster}
        canViewMyLeaves={canViewMyLeaves}
        canViewWorkforceGraph={canViewWorkforceGraph}
        canViewAttendanceGraph={canViewAttendanceGraph}
        canViewLeaveGraph={canViewLeaveGraph}
        todayAttendanceState={todayAttendanceState}
        monthlyAttendance={monthlyAttendance}
        todayRosterDuty={todayRosterDuty}
        upcomingDuties={upcomingDuties}
        myLeaves={myLeaves}
        myRegularizations={myRegularizations}
        pendingLeavesCount={pendingLeavesCount}
        pendingRegsCount={pendingRegsCount}
        actionLoading={actionLoading}
        onCheckIn={handleCheckIn}
        onCheckOut={handleCheckOut}
        workforceGraphData={workforceGraphData}
        attendanceGraphData={attendanceGraphData}
        leaveGraphData={leaveGraphData}
      />
    );
  }

  return (
    <AdminOverviewView
      greeting={greeting}
      userName={userName}
      hospital={hospital}
      stats={stats}
      queues={queues}
      loading={loading}
      refreshing={refreshing}
      error={error}
      onRetry={() => fetchOverview(false)}
      onRefresh={() => fetchOverview(true)}
      selectedMonth={selectedMonth}
      selectedYear={selectedYear}
      monthLabel={monthLabel}
      isCurrentMonth={isCurrentMonth}
      onChangeMonth={setSelectedMonth}
      onChangeYear={setSelectedYear}
      onResetCurrentMonth={handleResetCurrentMonth}
      canViewAttendance={canViewAttendance}
      canViewLeaves={canViewLeaves}
      canViewRoster={canViewRoster}
      canViewWorkforceGraph={canViewWorkforceGraph}
      canViewAttendanceGraph={canViewAttendanceGraph}
      canViewLeaveGraph={canViewLeaveGraph}
      workforceGraphData={workforceGraphData}
      attendanceGraphData={attendanceGraphData}
      leaveGraphData={leaveGraphData}
    />
  );
};

export default OverviewPage;
