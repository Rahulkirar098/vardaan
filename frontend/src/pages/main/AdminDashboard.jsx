import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Chip,
  Grid,
  Stack,
} from '@mui/material';
import {
  AccessTimeRounded,
  AddRounded,
  ArrowForwardRounded,
  BadgeRounded,
  EventNoteRounded,
  FingerprintRounded,
  GroupRounded,
  MoreHorizRounded,
  RefreshRounded,
  ScheduleRounded,
} from '@mui/icons-material';
import {
  attendanceService,
  employeeService,
  hospitalService,
  leaveService,
  normalizeApiError,
  rosterService,
} from '../../services/api';
import { KPIGrid } from '../../layout';

import { TodayAttendanceCard } from '../../components/features';
import { useSnackbar } from '../../theme/useSnackbar';
import { colors, uiStyles } from '../../theme/tokens';
import { useFocusRefetch } from '../../utils';
import { hasPermission, PERMISSIONS } from '../../utils/permissions';
import { formatTime12h as format12h, getTodayDateStr } from '../../utils/dateUtils';
import {
  AppButton,
  AppIconButton,
  AppText,
  ErrorState,
  GlassCard,
  KPICard,
  KPICardWithAction,
  MainContentLoader,
  PageHeader,
  StyledPanel,
} from '../../components/common';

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



import { useTheme } from '@mui/material/styles';

// ─── OPERATIONAL SECTION CARD ──────────────────────────────────────────────────
const SectionCard = ({ title, subtitle, value, valueLabel, icon: Icon, action }) => {
  const theme = useTheme();
  return (
    <StyledPanel
      sx={{
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Stack spacing={2} sx={{ height: '100%', justifyContent: 'space-between' }}>
        <Box>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <AppText sx={{ fontSize: '1rem', fontWeight: 800, color: theme.palette.text.primary }}>
              {title}
            </AppText>
            {Icon && <Icon sx={{ fontSize: 20, color: theme.palette.text.secondary }} />}
          </Stack>
          {subtitle && (
            <AppText sx={{ fontSize: '0.8125rem', color: theme.palette.text.secondary, mt: 0.5 }}>
              {subtitle}
            </AppText>
          )}
        </Box>

        <Box sx={{ my: 1 }}>
          <AppText sx={{ fontSize: '2rem', fontWeight: 800, color: theme.palette.text.primary, lineHeight: 1.1 }}>
            {value}
          </AppText>
          {valueLabel && (
            <AppText sx={{ fontSize: '0.775rem', color: theme.palette.text.secondary, mt: 0.5, fontWeight: 500 }}>
              {valueLabel}
            </AppText>
          )}
        </Box>

        <Box pt={0.5}>{action}</Box>
      </Stack>
    </StyledPanel>
  );
};

// ─── WORKFORCE OVERVIEW GRAPH (BAR CHART) ──────────────────────────────────────
const WorkforceOverviewGraph = ({ data = [] }) => {
  const theme = useTheme();
  const maxCount = useMemo(() => {
    if (!data.length) return 1;
    return Math.max(...data.map((d) => d.count), 1);
  }, [data]);

  return (
    <StyledPanel
      sx={{
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Box>
        <AppText sx={{ fontSize: '1rem', fontWeight: 800, color: theme.palette.text.primary }}>
          WORKFORCE OVERVIEW
        </AppText>
        <AppText sx={{ fontSize: '0.8125rem', color: theme.palette.text.secondary, mt: 0.2 }}>
          Employees by position
        </AppText>

        <Stack spacing={2} sx={{ mt: 3 }}>
          {data.length === 0 ? (
            <AppText sx={{ fontSize: '0.875rem', color: theme.palette.text.secondary, py: 2 }}>
              No employee workforce data available.
            </AppText>
          ) : (
            data.map((item, idx) => {
              const pct = Math.round((item.count / maxCount) * 100);
              const barColors = colors.charts;
              const color = barColors[idx % barColors.length];

              return (
                <Box key={item.position || idx}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                    <AppText sx={{ fontSize: '0.8125rem', fontWeight: 700, color: theme.palette.text.primary }}>
                      {item.position}
                    </AppText>
                    <AppText sx={{ fontSize: '0.8125rem', fontWeight: 800, color: theme.palette.text.primary }}>
                      {item.count}
                    </AppText>
                  </Stack>
                  <Box sx={{ width: '100%', height: 8, backgroundColor: theme.palette.action.hover, borderRadius: 4, overflow: 'hidden' }}>
                    <Box
                      sx={{
                        width: `${pct}%`,
                        height: '100%',
                        backgroundColor: color,
                        borderRadius: 4,
                        transition: 'width 500ms ease-in-out',
                      }}
                    />
                  </Box>
                </Box>
              );
            })
          )}
        </Stack>
      </Box>
    </StyledPanel>
  );
};

// ─── ATTENDANCE GRAPH (DONUT CHART) ────────────────────────────────────────────
const AttendanceDonutGraph = ({ data }) => {
  const theme = useTheme();
  const todayDateStr = useMemo(() => {
    return new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }, []);

  const present = data?.present || 0;
  const late = data?.late || 0;
  const absent = data?.absent || 0;
  const total = data?.total || (present + late + absent);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    if (total === 0) {
      return [{ color: colors.border, dasharray: `${circumference} 0`, dashoffset: 0 }];
    }
    const items = [
      { count: present, color: colors.success, label: 'Present' },
      { count: late, color: colors.warning, label: 'Late' },
      { count: absent, color: colors.error, label: 'Absent' },
    ];
    let currentOffset = 0;
    return items.map((item) => {
      const segmentLen = (item.count / total) * circumference;
      const res = {
        ...item,
        dasharray: `${segmentLen} ${circumference - segmentLen}`,
        dashoffset: -currentOffset,
      };
      currentOffset += segmentLen;
      return res;
    });
  }, [present, late, absent, total, circumference]);

  return (
    <StyledPanel
      sx={{
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Box>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <AppText sx={{ fontSize: '1rem', fontWeight: 800, color: theme.palette.text.primary }}>
            ATTENDANCE
          </AppText>
          <AppText sx={{ fontSize: '0.75rem', fontWeight: 600, color: theme.palette.text.secondary }}>
            Today · {todayDateStr}
          </AppText>
        </Stack>

        <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', my: 2.5 }}>
          <svg width="140" height="140" viewBox="0 0 160 160">
            <g transform="rotate(-90 80 80)">
              {segments.map((seg, idx) => (
                <circle
                  key={idx}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="transparent"
                  stroke={seg.color}
                  strokeWidth="18"
                  strokeDasharray={seg.dasharray}
                  strokeDashoffset={seg.dashoffset}
                  strokeLinecap="butt"
                />
              ))}
            </g>
          </svg>
          <Box sx={{ position: 'absolute', textAlign: 'center' }}>
            <AppText sx={{ fontSize: '1.75rem', fontWeight: 800, color: theme.palette.text.primary, lineHeight: 1 }}>
              {total}
            </AppText>
            <AppText sx={{ fontSize: '0.75rem', color: theme.palette.text.secondary, fontWeight: 600, mt: 0.2 }}>
              Recorded
            </AppText>
          </Box>
        </Box>

        <Grid container spacing={1.5} sx={{ mt: 1 }}>
          <Grid xs={6}>
            <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1}>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: colors.success }} />
              <AppText sx={{ fontSize: '0.8125rem', color: theme.palette.text.secondary, fontWeight: 600 }}>
                Present
              </AppText>
              <AppText sx={{ fontSize: '0.8125rem', fontWeight: 800, color: theme.palette.text.primary, ml: 'auto' }}>
                {present}
              </AppText>
            </Stack>
          </Grid>
          <Grid xs={6}>
            <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1}>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: colors.warning }} />
              <AppText sx={{ fontSize: '0.8125rem', color: theme.palette.text.secondary, fontWeight: 600 }}>
                Late
              </AppText>
              <AppText sx={{ fontSize: '0.8125rem', fontWeight: 800, color: theme.palette.text.primary, ml: 'auto' }}>
                {late}
              </AppText>
            </Stack>
          </Grid>
          <Grid xs={6}>
            <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1}>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: colors.error }} />
              <AppText sx={{ fontSize: '0.8125rem', color: theme.palette.text.secondary, fontWeight: 600 }}>
                Absent
              </AppText>
              <AppText sx={{ fontSize: '0.8125rem', fontWeight: 800, color: theme.palette.text.primary, ml: 'auto' }}>
                {absent}
              </AppText>
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </StyledPanel>
  );
};

// ─── LEAVE OVERVIEW GRAPH ──────────────────────────────────────────────────────
const LeaveOverviewGraph = ({ data }) => {
  const theme = useTheme();
  const pending = data?.pending || 0;
  const approved = data?.approved || 0;
  const rejected = data?.rejected || 0;

  const items = [
    {
      label: 'Pending requests',
      tag: 'Pending',
      count: pending,
      bg: colors.warningLight,
      color: colors.warning,
    },
    {
      label: 'Approved requests',
      tag: 'Approved',
      count: approved,
      bg: colors.successLight,
      color: colors.success,
    },
    {
      label: 'Rejected requests',
      tag: 'Rejected',
      count: rejected,
      bg: colors.errorLight,
      color: colors.error,
    },
  ];

  const currentMonthYear = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });

  return (
    <StyledPanel
      sx={{
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <AppText sx={{ fontSize: '0.95rem', fontWeight: 800, color: theme.palette.text.primary, letterSpacing: '0.02em' }}>
              LEAVE OVERVIEW
            </AppText>
            <AppText sx={{ fontSize: '0.8125rem', color: theme.palette.text.secondary, mt: 0.3, fontWeight: 500 }}>
              {currentMonthYear}
            </AppText>
          </Box>
          <AppIconButton size="small" sx={{ color: theme.palette.text.secondary, p: 0.5 }}>
            <MoreHorizRounded />
          </AppIconButton>
        </Box>

        <Stack spacing={1.5} sx={{ mt: 1 }}>
          {items.map((item) => (
            <Box
              key={item.label}
              sx={{
                p: 1.5,
                px: 2,
                borderRadius: '12px',
                backgroundColor: colors.surfaceGreen,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <AppText sx={{ fontSize: '0.875rem', fontWeight: 600, color: colors.textPrimary }}>
                {item.label}
              </AppText>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    px: 1.5,
                    py: 0.35,
                    borderRadius: '12px',
                    backgroundColor: item.bg,
                    color: item.color,
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {item.tag}
                </Box>
                <AppText sx={{ fontSize: '1rem', fontWeight: 700, color: colors.textPrimary, minWidth: 16, textAlign: 'right' }}>
                  {item.count}
                </AppText>
              </Box>
            </Box>
          ))}
        </Stack>
      </Box>
    </StyledPanel>
  );
};

// ─── OPERATIONAL GRAPHS CONTAINER (PERMISSION BASED REFLOW) ───────────────────
const OperationalGraphsSection = ({
  canViewWorkforce,
  canViewAttendance,
  canViewLeave,
  workforceData,
  attendanceData,
  leaveData,
}) => {
  const visibleCards = [];

  if (canViewWorkforce) {
    visibleCards.push({
      key: 'workforce',
      component: <WorkforceOverviewGraph data={workforceData} />,
    });
  }

  if (canViewAttendance && attendanceData) {
    visibleCards.push({
      key: 'attendance',
      component: <AttendanceDonutGraph data={attendanceData} />,
    });
  }

  if (canViewLeave) {
    visibleCards.push({
      key: 'leave',
      component: <LeaveOverviewGraph data={leaveData} />,
    });
  }

  if (visibleCards.length === 0) return null;

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: visibleCards.length === 2 ? 'repeat(2, 1fr)' : '1fr',
          md: `repeat(${Math.min(visibleCards.length, 3)}, minmax(0, 1fr))`,
        },
        gap: 2.5,
      }}
    >
      {visibleCards.map((card) => (
        <Box
          key={card.key}
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {card.component}
        </Box>
      ))}
    </Box>
  );
};

// ─── MAIN ADMIN DASHBOARD COMPONENT ────────────────────────────────────────────
const AdminDashboard = () => {
  const navigate = useNavigate();
  const userRole = getUserRoleFromStorage();
  const userName = localStorage.getItem('userName') || 'User';

  const [hospital, setHospital] = useState(null);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    pendingLeaves: 0,
    todayAttendance: 0,
    todayRosterAssigned: 0,
    pendingRegularizations: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const hasLoadedRef = useRef(false);

  // Employee Dashboard State
  const [todayAttendanceState, setTodayAttendanceState] = useState(null);
  const [todayRosterDuty, setTodayRosterDuty] = useState(null);
  const [myLeaves, setMyLeaves] = useState([]);
  const [myRegularizations, setMyRegularizations] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);
  const { showSnackbar: showSnack } = useSnackbar();

  // Permission Checks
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
  const canViewLeaves = hasPermission(PERMISSIONS.LEAVE_VIEW) || hasPermission(PERMISSIONS.LEAVE_VIEW_WORKFORCE) || userRole === 'admin';
  const canViewAttendance = hasPermission(PERMISSIONS.ATTENDANCE_VIEW) || hasPermission(PERMISSIONS.ATTENDANCE_VIEW_WORKFORCE) || userRole === 'admin';

  // Permission-Based Graph Visibility Checks
  const canViewWorkforceGraph = hasPermission(PERMISSIONS.EMPLOYEE_VIEW);
  const canViewAttendanceGraph = hasPermission(PERMISSIONS.ATTENDANCE_VIEW);
  const canViewLeaveGraph = hasPermission(PERMISSIONS.LEAVE_VIEW);

  const [workforceGraphData, setWorkforceGraphData] = useState([]);
  const [attendanceGraphData, setAttendanceGraphData] = useState(null);
  const [leaveGraphData, setLeaveGraphData] = useState(null);

  const fetchOverview = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setLoading(true);
      }
      setError('');

      if (userRole === 'admin') {
        const res = await hospitalService.getHospitalOverview();
        const data = res?.data || {};
        setHospital(data.hospital || null);
        setStats(data.stats || {
          totalEmployees: 0,
          activeEmployees: 0,
          pendingLeaves: 0,
          todayAttendance: 0,
          todayRosterAssigned: 0,
          pendingRegularizations: 0,
        });
      } else {
        // Employee Dashboard Data (gated by module & feature permissions)
        const todayDateKey = getTodayDateStr();
        const [attRes, rosterRes, leaveRes, regRes] = await Promise.allSettled([
          canViewTodayAttendance
            ? attendanceService.getTodayAttendance(todayDateKey)
            : Promise.resolve(null),
          canViewMyRoster
            ? rosterService.getMyRoster('current')
            : Promise.resolve(null),
          canViewMyLeaves
            ? leaveService.getMyLeaves({ limit: 50 })
            : Promise.resolve(null),
          canViewTodayAttendance
            ? attendanceService.getMyRegularizations()
            : Promise.resolve(null),
        ]);

        if (attRes.status === 'fulfilled' && attRes.value) {
          const attData = attRes.value?.data || attRes.value || null;
          setTodayAttendanceState(attData);
        }

        if (rosterRes.status === 'fulfilled' && rosterRes.value) {
          const assignments = rosterRes.value?.data || rosterRes.value || [];
          const todayStr = getTodayDateStr();
          const todayDuty = Array.isArray(assignments)
            ? assignments.find((ass) => {
                const d = ass.date ? getTodayDateStr(ass.date) : '';
                return d === todayStr;
              })
            : null;
          setTodayRosterDuty(todayDuty || null);
        }

        if (leaveRes.status === 'fulfilled' && leaveRes.value) {
          const lData =
            leaveRes.value?.data?.leaves || leaveRes.value?.data || [];
          setMyLeaves(Array.isArray(lData) ? lData : []);
        }

        if (regRes.status === 'fulfilled' && regRes.value) {
          const rData = regRes.value?.data || regRes.value || [];
          setMyRegularizations(Array.isArray(rData) ? rData : []);
        }
      }

      // Operational Graph Data Fetching (Strictly PERMISSION -> GRAPH DATA)
      const graphPromises = [];

      if (canViewWorkforceGraph) {
        graphPromises.push(
          employeeService.listEmployees({ limit: 100 })
            .then((res) => {
              const empList = res?.data?.employees || (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
              const counts = {};
              if (Array.isArray(empList)) {
                empList.forEach((emp) => {
                  const posName = (typeof emp.positionId === 'object' && emp.positionId?.name) || emp.position?.name || emp.position || emp.designation || (emp.role ? String(emp.role).toUpperCase() : 'Staff');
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
          attendanceService.getAttendanceStats({ scope: 'hospital' })
            .then((res) => {
              const data = res?.data || res || {};
              setAttendanceGraphData({
                present: data.present || 0,
                late: data.halfDay || data.late || 0,
                absent: data.absent || 0,
                total: (data.present || 0) + (data.halfDay || data.late || 0) + (data.absent || 0),
              });
            })
            .catch(() => {})
        );
      }

      if (canViewLeaveGraph) {
        graphPromises.push(
          leaveService.getLeaveStats()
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
      setError(
        normalizeApiError(err).message || 'Unable to load dashboard metrics.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    userRole,
    canViewTodayAttendance,
    canViewMyRoster,
    canViewMyLeaves,
    canViewWorkforceGraph,
    canViewAttendanceGraph,
    canViewLeaveGraph,
  ]);

  const refetchOverview = useCallback(() => {
    fetchOverview(false);
  }, [fetchOverview]);

  useFocusRefetch(refetchOverview);

  const handleCheckIn = async () => {
    try {
      setActionLoading(true);
      const res = await attendanceService.checkIn({ dateStr: getTodayDateStr() });
      const attData = res?.data || res;
      if (attData) setTodayAttendanceState(attData);
      showSnack('Checked in successfully', 'success');
      await fetchOverview();
    } catch (err) {
      console.error('Check in error:', err);
      showSnack(normalizeApiError(err).message || 'Check in failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setActionLoading(true);
      const res = await attendanceService.checkOut({ dateStr: getTodayDateStr() });
      const attData = res?.data || res;
      if (attData) setTodayAttendanceState(attData);
      showSnack('Checked out successfully', 'success');
      await fetchOverview();
    } catch (err) {
      console.error('Check out error:', err);
      showSnack(normalizeApiError(err).message || 'Check out failed', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const pendingLeavesCount = useMemo(
    () => myLeaves.filter((l) => (l.status || '').toUpperCase() === 'PENDING').length,
    [myLeaves]
  );

  const pendingRegsCount = useMemo(
    () => myRegularizations.filter((r) => (r.status || '').toUpperCase() === 'PENDING').length,
    [myRegularizations]
  );

  // ───────────────────────────────────────────────────────────────────────────
  // EMPLOYEE / NURSE / HR DASHBOARD VIEW
  // ───────────────────────────────────────────────────────────────────────────
  const checkInVal = todayAttendanceState?.checkIn || todayAttendanceState?.checkInTime;
  const checkOutVal = todayAttendanceState?.checkOut || todayAttendanceState?.checkOutTime;

  const isCheckedOut = Boolean(checkInVal && checkOutVal) || todayAttendanceState?.status === 'CHECKED_OUT';
  const isCheckedIn = !isCheckedOut && Boolean(checkInVal);

  const isAbsent = !checkInVal && todayAttendanceState?.status === 'ABSENT';
  const hasAttendanceRecord = Boolean(todayAttendanceState);

  if (userRole === 'employee') {
    return (
      <>
        <PageHeader
          title={`${getGreeting()}, ${userName}`}
          description="Here is your personal work and shift summary for today."
          actions={
            <AppButton
              variant="outlined"
              size="small"
              startIcon={<RefreshRounded />}
              onClick={() => fetchOverview(true)}
              loading={refreshing}
            >
              Refresh
            </AppButton>
          }
        />

          {error && <ErrorState message={error} onRetry={fetchOverview} />}

          {loading ? (
            <MainContentLoader />
          ) : (
            <>
              {/* Today Status & Duty Cards */}
              {(canViewTodayAttendance || canViewMyRoster) && (
                <Grid container spacing={2.5}>
                  {/* ATTENDANCE ACTION CARD */}
                  {canViewTodayAttendance && (
                    <Grid xs={12} md={canViewMyRoster ? 6 : 12}>
                      <TodayAttendanceCard
                        attendance={todayAttendanceState}
                        loading={loading}
                        submitting={actionLoading}
                        onCheckIn={handleCheckIn}
                        onCheckOut={handleCheckOut}
                        fullHeight
                      />
                    </Grid>
                  )}

                  {/* TODAY'S ROSTER DUTY CARD */}
                  {canViewMyRoster && (
                    <Grid xs={12} md={canViewTodayAttendance ? 6 : 12}>
                      <GlassCard sx={{ ...uiStyles.cardPadding, height: '100%' }}>
                        <Stack spacing={2} sx={{ height: '100%', justifyContent: 'space-between' }}>
                          <Box>
                            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                              <AppText sx={{ fontSize: '0.75rem', fontWeight: 700, color: colors.secondaryText, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                Today&apos;s Roster Duty
                              </AppText>
                              <ScheduleRounded sx={{ color: colors.secondaryText, fontSize: 20 }} />
                            </Stack>

                            {todayRosterDuty ? (
                              <>
                                <AppText sx={{ fontSize: '1.5rem', fontWeight: 800, color: colors.foreground, mt: 1 }}>
                                  {todayRosterDuty.dutyArea}
                                </AppText>
                                <AppText sx={{ fontSize: '0.85rem', color: colors.secondaryText, mt: 0.5 }}>
                                  Shift: <strong>{todayRosterDuty.shiftTitle}</strong> ({format12h(todayRosterDuty.startTime)} – {format12h(todayRosterDuty.endTime)})
                                </AppText>
                                {todayRosterDuty.notes && (
                                  <AppText sx={{ fontSize: '0.75rem', color: colors.secondaryText, display: 'block', mt: 1 }}>
                                    Notes: {todayRosterDuty.notes}
                                  </AppText>
                                )}
                              </>
                            ) : (
                              <>
                                <AppText sx={{ fontSize: '1.25rem', fontWeight: 700, color: colors.secondaryText, mt: 1 }}>
                                  No Roster Assigned
                                </AppText>
                                <AppText sx={{ fontSize: '0.85rem', color: colors.mutedForeground, mt: 0.5 }}>
                                  No roster assigned for today.
                                </AppText>
                              </>
                            )}
                          </Box>

                          <Box pt={1}>
                            <AppButton
                              variant="secondary"
                              size="small"
                              endIcon={<ArrowForwardRounded fontSize="small" />}
                              onClick={() => navigate('/roster')}
                            >
                              View My Roster
                            </AppButton>
                          </Box>
                        </Stack>
                      </GlassCard>
                    </Grid>
                  )}
                </Grid>
              )}

              {/* Employee Summary Cards */}
              <KPIGrid>
                {canViewMyLeaves && (
                  <KPICardWithAction
                    title="My Leaves"
                    value={myLeaves.length}
                    description={pendingLeavesCount ? `${pendingLeavesCount} request pending approval` : 'No pending requests'}
                    icon={EventNoteRounded}
                    actionLabel="Apply Leave →"
                    onAction={() => navigate('/leaves')}
                  />
                )}
                {canViewTodayAttendance && (
                  <>
                    <KPICardWithAction
                      title="My Attendance"
                      value={isCheckedOut ? 'Completed' : isCheckedIn ? 'Active' : isAbsent ? 'Absent' : hasAttendanceRecord ? 'Recorded' : 'None'}
                      description="View past attendance history"
                      icon={AccessTimeRounded}
                      actionLabel="Attendance History →"
                      onAction={() => navigate('/attendance')}
                    />
                    <KPICardWithAction
                      title="Regularization"
                      value={pendingRegsCount}
                      description={pendingRegsCount ? 'Pending manager action' : 'No pending requests'}
                      icon={FingerprintRounded}
                      actionLabel="Request Regularization →"
                      onAction={() => navigate('/attendance')}
                    />
                  </>
                )}
                <KPICardWithAction
                  title="My Profile"
                  value="Account"
                  description="Personal details & credentials"
                  icon={BadgeRounded}
                  actionLabel="View Profile →"
                  onAction={() => navigate('/profile')}
                />
              </KPIGrid>

              {/* Permission-Based Operational Graphs */}
              <OperationalGraphsSection
                canViewWorkforce={canViewWorkforceGraph}
                canViewAttendance={canViewAttendanceGraph}
                canViewLeave={canViewLeaveGraph}
                workforceData={workforceGraphData}
                attendanceData={attendanceGraphData || (() => {
                  const status = String(todayAttendanceState?.status || '').toUpperCase();
                  const late = status === 'HALF_DAY' ? 1 : 0;
                  const absent = status === 'ABSENT' ? 1 : 0;
                  const present = status === 'PRESENT' || status === 'CHECKED_OUT' || (Boolean(checkInVal) && !late && !absent) ? 1 : 0;
                  return { present, late, absent, total: present + late + absent };
                })()}
                leaveData={leaveGraphData || {
                  pending: pendingLeavesCount,
                  approved: myLeaves.filter((l) => (l.status || '').toUpperCase() === 'APPROVED').length,
                  rejected: myLeaves.filter((l) => (l.status || '').toUpperCase() === 'REJECTED').length,
                  total: myLeaves.length,
                }}
              />

            </>
          )}
      </>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // ADMIN DASHBOARD VIEW
  // ───────────────────────────────────────────────────────────────────────────
  const hospitalDisplayName = hospital?.name || 'Vardaan Multispeciality Hospital';

  return (
    <>
      {/* Header Intro & Actions */}
      <PageHeader
          title={`${getGreeting()}, ${userName}`}
          description={`${hospitalDisplayName} · Overview of hospital operations and team.`}
          actions={
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
              <AppButton
                variant="outlined"
                size="small"
                startIcon={<RefreshRounded />}
                onClick={() => fetchOverview(true)}
                loading={refreshing}
              >
                Refresh
              </AppButton>

              <AppButton
                variant="secondary"
                size="small"
                startIcon={<AddRounded sx={{ fontSize: 18 }} />}
                onClick={() => navigate('/employees')}
              >
                Add Employee
              </AppButton>

              <AppButton
                variant="secondary"
                size="small"
                startIcon={<AddRounded sx={{ fontSize: 18 }} />}
                onClick={() => navigate('/positions')}
              >
                Create Position
              </AppButton>

              <AppButton
                variant="primary"
                size="small"
                startIcon={<AddRounded sx={{ fontSize: 18 }} />}
                onClick={() => navigate('/roster')}
              >
                Create Roster
              </AppButton>
            </Stack>
          }
        />

        {error && <ErrorState message={error} onRetry={fetchOverview} />}

        {loading ? (
          <MainContentLoader />
        ) : (
          <>
            {/* Hospital Summary KPI Grid */}
            <KPIGrid>
              <KPICard
                title="Total Workforce"
                value={stats.totalEmployees || stats.activeEmployees || stats.hrCount || 0}
                footer="All employees"
                icon={GroupRounded}
              />

              <KPICard
                title="Active Staff"
                value={stats.activeEmployees || stats.totalEmployees || 0}
                footer="Currently employed"
                icon={BadgeRounded}
              />

              <KPICardWithAction
                title="Today's Attendance"
                value={stats.todayAttendance}
                description="Attendance records recorded today"
                icon={AccessTimeRounded}
                actionLabel="View Attendance →"
                onAction={() => navigate('/attendance')}
              />

              <KPICard
                title="Pending Leave Requests"
                value={stats.pendingLeaves}
                footer={<Chip label={stats.pendingLeaves > 0 ? 'Action Required' : 'Up to date'} size="small" sx={{ fontSize: '0.75rem', fontWeight: 700, height: 22, borderRadius: '8px', backgroundColor: stats.pendingLeaves > 0 ? colors.warningLight : colors.primaryLight, color: stats.pendingLeaves > 0 ? colors.warning : colors.textSecondary }} />}
                icon={EventNoteRounded}
              />

              <KPICardWithAction
                title="Today's Scheduled Staff"
                value={stats.todayRosterAssigned}
                description="Assigned in published roster today"
                icon={ScheduleRounded}
                actionLabel="Manage Roster →"
                onAction={() => navigate('/roster')}
              />

              <KPICard
                title="Pending Regularization"
                value={stats.pendingRegularizations}
                footer={<Chip label={stats.pendingRegularizations > 0 ? 'Action Required' : 'None'} size="small" sx={{ fontSize: '0.75rem', fontWeight: 700, height: 22, borderRadius: '8px', backgroundColor: stats.pendingRegularizations > 0 ? colors.warningLight : colors.primaryLight, color: stats.pendingRegularizations > 0 ? colors.warning : colors.textSecondary }} />}
                icon={AccessTimeRounded}
              />
            </KPIGrid>

            {/* Permission-Based Operational Graphs */}
            <OperationalGraphsSection
              canViewWorkforce={canViewWorkforceGraph}
              canViewAttendance={canViewAttendanceGraph}
              canViewLeave={canViewLeaveGraph}
              workforceData={workforceGraphData}
              attendanceData={attendanceGraphData}
              leaveData={leaveGraphData || {
                pending: stats.pendingLeaves || 0,
                approved: leaveGraphData?.approved || 0,
                rejected: leaveGraphData?.rejected || 0,
                total: stats.pendingLeaves || 0,
              }}
            />

            {/* Operational Section Cards (2 Columns) */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  md: 'repeat(2, 1fr)',
                },
                gap: 2.5,
              }}
            >
              {/* ATTENDANCE OVERVIEW */}
              {canViewAttendance && (
                <SectionCard
                  title="Attendance Today"
                  subtitle="Track attendance records and check-in or check-out times."
                  value={stats.todayAttendance}
                  valueLabel="Staff with attendance recorded today"
                  icon={AccessTimeRounded}
                  action={
                    <AppButton
                      variant="secondary"
                      size="small"
                      endIcon={<ArrowForwardRounded fontSize="small" />}
                      onClick={() => navigate('/attendance')}
                    >
                      Open Attendance Log
                    </AppButton>
                  }
                />
              )}

              {/* LEAVE MANAGEMENT OVERVIEW */}
              {canViewLeaves && (
                <SectionCard
                  title="Leave Management"
                  subtitle="Review and approve staff leave requests."
                  value={stats.pendingLeaves}
                  valueLabel={stats.pendingLeaves === 1 ? '1 request needs review' : `${stats.pendingLeaves} requests need review`}
                  icon={EventNoteRounded}
                  action={
                    <AppButton
                      variant="secondary"
                      size="small"
                      endIcon={<ArrowForwardRounded fontSize="small" />}
                      onClick={() => navigate('/leaves')}
                    >
                      Review Leave Requests
                    </AppButton>
                  }
                />
              )}

              {/* ROSTER OPERATIONAL OVERVIEW */}
              {canViewRoster && (
                <SectionCard
                  title="Roster & Duty Planning"
                  subtitle="Manage shift templates, published schedules, and duty assignments."
                  value={stats.todayRosterAssigned}
                  valueLabel="Staff assigned on published roster today"
                  icon={ScheduleRounded}
                  action={
                    <AppButton
                      variant="secondary"
                      size="small"
                      endIcon={<ArrowForwardRounded fontSize="small" />}
                      onClick={() => navigate('/roster')}
                    >
                      Manage Work Roster
                    </AppButton>
                  }
                />
              )}

              {/* REGULARIZATION OVERVIEW */}
              {canViewAttendance && (
                <SectionCard
                  title="Attendance Regularization"
                  subtitle="Approve or decline attendance correction requests."
                  value={stats.pendingRegularizations}
                  valueLabel="Pending regularization requests"
                  icon={AccessTimeRounded}
                  action={
                    <AppButton
                      variant="secondary"
                      size="small"
                      endIcon={<ArrowForwardRounded fontSize="small" />}
                      onClick={() => navigate('/attendance')}
                    >
                      Review Regularizations
                    </AppButton>
                  }
                />
              )}
            </Box>
          </>
        )}
    </>
  );
};

export default AdminDashboard;
