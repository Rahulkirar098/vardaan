import { useMemo, useState } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { EventBusyRounded, PersonOutlineRounded } from '@mui/icons-material';
import { UnifiedCalendar } from '../../../../components/calendar';
import InitialsAvatar from '../../../../components/InitialsAvatar';
import StatusBadge from '../../../../components/StatusBadge';
import { colors } from '../../../../theme/tokens';
import {
  formatDate,
  getTodayDateStr,
  parseLocalDateStr,
} from '../../../../utils/dateUtils';
import { leaveStyles as sx } from '../style';
import { getLeaveTypeMeta } from './LeaveConstants';

function getLeavePersonName(leave) {
  const emp = leave?.employeeId;
  if (emp && typeof emp === 'object') {
    const full = `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
    if (full) return full;
    if (emp.email) return emp.email;
  }
  if (leave?.appliedBy && typeof leave.appliedBy === 'object') {
    return leave.appliedBy.name || leave.appliedBy.email || 'Employee';
  }
  return 'Employee';
}

function getLeaveStatusColors(status) {
  const lower = String(status || '').toLowerCase();
  if (lower === 'approved') return colors.status.success;
  if (lower === 'rejected') return colors.status.danger;
  if (lower === 'pending') return colors.status.warning;
  return colors.status.neutral;
}

export function LeaveCalendarTab({ leaves }) {
  const [selectedDateStr, setSelectedDateStr] = useState(() =>
    getTodayDateStr(),
  );

  const activeLeaves = useMemo(
    () =>
      [...leaves]
        .filter((leave) => String(leave.status || '').toLowerCase() !== 'cancelled')
        .sort(
          (a, b) =>
            (parseLocalDateStr(a.startDate)?.getTime() || 0) -
            (parseLocalDateStr(b.startDate)?.getTime() || 0),
        ),
    [leaves],
  );

  const leavesByDate = useMemo(() => {
    const map = {};
    activeLeaves.forEach((leave) => {
      const start = parseLocalDateStr(leave.startDate);
      const end = parseLocalDateStr(leave.endDate || leave.startDate);
      if (!start || !end) return;

      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());

      while (cur <= endDay) {
        const key = getTodayDateStr(cur);
        if (!map[key]) map[key] = [];
        map[key].push(leave);
        cur.setDate(cur.getDate() + 1);
      }
    });
    return map;
  }, [activeLeaves]);

  const selectedDateLeaves = leavesByDate[selectedDateStr] || [];

  const renderMonthCellContent = (_day, dayEvents) => {
    if (!dayEvents || dayEvents.length === 0) {
      return null;
    }

    const visibleEvents = dayEvents.slice(0, 2);
    const remainingCount = dayEvents.length - visibleEvents.length;

    return (
      <Stack spacing={0.35} sx={{ width: '100%', minWidth: 0, mt: 0.5 }}>
        {visibleEvents.map((evt, idx) => {
          const palette = getLeaveStatusColors(evt.status);
          const personName = getLeavePersonName(evt);
          const typeMeta = getLeaveTypeMeta(evt.leaveType);
          return (
            <Box
              key={evt._id || evt.id || idx}
              sx={{
                px: 0.6,
                py: 0.2,
                borderRadius: '4px',
                backgroundColor: palette.light,
                border: `1px solid ${palette.border}`,
                color: palette.text,
                fontSize: { xs: '0.6rem', sm: '0.66rem' },
                fontWeight: 700,
                lineHeight: 1.2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={`${personName} • ${typeMeta.label} (${evt.status})`}
            >
              {personName}
            </Box>
          );
        })}
        {remainingCount > 0 && (
          <Typography
            variant="caption"
            sx={{
              fontSize: '0.62rem',
              fontWeight: 700,
              color: colors.secondaryText,
              px: 0.4,
            }}
          >
            +{remainingCount} more
          </Typography>
        )}
      </Stack>
    );
  };

  const renderCalendarEventItem = (evt, idx) => {
    const palette = getLeaveStatusColors(evt.status);
    const personName = getLeavePersonName(evt);
    const typeMeta = getLeaveTypeMeta(evt.leaveType);

    return (
      <Box
        key={evt._id || evt.id || idx}
        sx={{
          p: 0.75,
          borderRadius: '6px',
          backgroundColor: palette.light,
          border: `1px solid ${palette.border}`,
          color: palette.text,
          minWidth: 0,
          width: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <Typography
          variant="caption"
          sx={{ fontWeight: 700, fontSize: '0.7rem', display: 'block' }}
          noWrap
        >
          {personName}
        </Typography>
        <Typography
          variant="caption"
          sx={{ fontSize: '0.62rem', opacity: 0.9, display: 'block' }}
          noWrap
        >
          {typeMeta.label}
        </Typography>
      </Box>
    );
  };

  const renderLeaveCard = (leave, clickable = false) => {
    const emp = leave.employeeId || {};
    const typeMeta = getLeaveTypeMeta(leave.leaveType);
    const displayName = getLeavePersonName(leave);
    const startKey = getTodayDateStr(leave.startDate);

    return (
      <Box
        key={leave._id || leave.id}
        onClick={clickable && startKey ? () => setSelectedDateStr(startKey) : undefined}
        sx={{
          ...sx.whosOnLeaveItem,
          cursor: clickable ? 'pointer' : 'default',
          ...(clickable
            ? { '&:hover': { borderColor: colors.strongBlue } }
            : {}),
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ minWidth: 0 }}
        >
          <InitialsAvatar name={displayName} size={38} />
          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }} noWrap>
              {displayName}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {emp.positionId?.name || 'Staff'} • {typeMeta.label}
            </Typography>
          </Box>
          <StatusBadge status={leave.status} />
        </Stack>

        <Box sx={sx.whosOnLeaveItemFooter}>
          <Typography variant="caption" color="text.secondary" noWrap>
            {formatDate(leave.startDate)} → {formatDate(leave.endDate)}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              color: colors.foreground,
              flexShrink: 0,
              ml: 1,
            }}
          >
            {leave.totalDays} {leave.totalDays === 1 ? 'Day' : 'Days'}
            {leave.isHalfDay
              ? ` (${leave.halfDaySession === 'SECOND_HALF' ? '2nd Half' : '1st Half'})`
              : ''}
          </Typography>
        </Box>
      </Box>
    );
  };

  return (
    <Box sx={sx.calendarLayoutGrid}>
      <Box sx={{ width: '100%', minWidth: 0 }}>
        <UnifiedCalendar
          events={activeLeaves}
          selectedDate={selectedDateStr}
          onDateSelect={(dateStr) => setSelectedDateStr(dateStr)}
          renderCellContent={renderMonthCellContent}
          renderEventItem={renderCalendarEventItem}
          legend={
            <Stack
              direction="row"
              spacing={{ xs: 1.5, sm: 3 }}
              sx={{ justifyContent: 'center', flexWrap: 'wrap', gap: 1 }}
            >
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box
                  sx={{
                    width: 7.5,
                    height: 7.5,
                    borderRadius: '50%',
                    backgroundColor: colors.status.success.main,
                  }}
                />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Approved Leave
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box
                  sx={{
                    width: 7.5,
                    height: 7.5,
                    borderRadius: '50%',
                    backgroundColor: colors.status.warning.main,
                  }}
                />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Pending Leave
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box
                  sx={{
                    width: 7.5,
                    height: 7.5,
                    borderRadius: '50%',
                    backgroundColor: colors.status.danger.main,
                  }}
                />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Rejected Leave
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <Box
                  sx={{
                    width: 7.5,
                    height: 7.5,
                    borderRadius: '50%',
                    backgroundColor: colors.strongBlue,
                  }}
                />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Today / Selected Date
                </Typography>
              </Stack>
            </Stack>
          }
        />
      </Box>

      <Box sx={{ width: '100%', minWidth: 0 }}>
        <Paper variant="outlined" sx={sx.whosOnLeavePaper}>
          <Stack
            direction="row"
            spacing={1.25}
            alignItems="center"
            sx={{ mb: 0.5 }}
          >
            <PersonOutlineRounded color="primary" />
            <Typography
              variant="h6"
              sx={{ fontWeight: 800, fontSize: '1.15rem', color: colors.foreground }}
            >
              Who&apos;s On Leave
            </Typography>
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            People who are on leave for{' '}
            <strong>{formatDate(selectedDateStr)}</strong>.
          </Typography>

          <Box sx={sx.whosOnLeaveListWrap}>
            {selectedDateLeaves.length === 0 ? (
              <Stack spacing={2}>
                <Box sx={sx.whosOnLeaveEmpty}>
                  <EventBusyRounded
                    sx={{ fontSize: 42, color: colors.mutedForeground, mb: 1 }}
                  />
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, color: 'text.secondary' }}
                  >
                    No one is on leave for this date.
                  </Typography>
                </Box>

                {activeLeaves.length > 0 && (
                  <Box>
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 700,
                        color: colors.secondaryText,
                        textTransform: 'uppercase',
                        letterSpacing: 0.5,
                        display: 'block',
                        mb: 1,
                      }}
                    >
                      Scheduled Leaves ({activeLeaves.length})
                    </Typography>
                    <Stack spacing={1.25}>
                      {activeLeaves.map((leave) => renderLeaveCard(leave, true))}
                    </Stack>
                  </Box>
                )}
              </Stack>
            ) : (
              <Stack spacing={1.5} sx={{ width: '100%', minWidth: 0 }}>
                {selectedDateLeaves.map((leave) => renderLeaveCard(leave, false))}
              </Stack>
            )}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
