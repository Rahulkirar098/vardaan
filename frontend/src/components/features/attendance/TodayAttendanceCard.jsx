import { useEffect, useMemo, useState } from 'react';
import { Box, Paper, Stack } from '@mui/material';
import {
  AccessTimeRounded,
  LoginRounded,
  LogoutRounded,
} from '@mui/icons-material';
import { colors } from '../../../theme/tokens';
import { formatDayFull, formatDuration, formatTime12h } from '../../../utils/date';
import { AppButton, AppInput, AppSkeleton, AppText, ConfirmDialog } from '../../common';
import { FeatureCardHeader, FeatureStatTile } from '../shared';

const pad2 = (value) => String(value).padStart(2, '0');

const formatTimerHms = (elapsedMs) => {
  const safeSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return `${pad2(hours)}h ${pad2(minutes)}m ${pad2(seconds)}s`;
};

const getStatusBadgeMeta = ({
  isCheckedOut,
  isHalfDay,
  isCheckedIn,
  isAbsent,
  isOnLeave,
  hasUnpunchedRecord,
}) => {
  if (isCheckedOut && isHalfDay) {
    return {
      label: 'Half Day',
      dotColor: colors.status.warning.main,
      textColor: colors.status.warning.text,
      bgColor: colors.status.warning.light,
      borderColor: colors.status.warning.border,
    };
  }
  if (isCheckedOut) {
    return {
      label: 'Present',
      dotColor: colors.status.success.main,
      textColor: colors.status.success.text,
      bgColor: colors.status.success.light,
      borderColor: colors.status.success.border,
    };
  }
  if (isCheckedIn) {
    return {
      label: 'Running',
      dotColor: colors.status.info.main,
      textColor: colors.status.info.text,
      bgColor: colors.status.info.light,
      borderColor: colors.status.info.border,
    };
  }
  if (isOnLeave) {
    return {
      label: 'On Leave',
      dotColor: colors.status.info.main,
      textColor: colors.status.info.text,
      bgColor: colors.status.info.light,
      borderColor: colors.status.info.border,
    };
  }
  if (isAbsent) {
    return {
      label: 'Absent',
      dotColor: colors.status.danger.main,
      textColor: colors.status.danger.text,
      bgColor: colors.status.danger.light,
      borderColor: colors.status.danger.border,
    };
  }
  if (hasUnpunchedRecord) {
    return {
      label: 'Recorded',
      dotColor: colors.status.info.main,
      textColor: colors.status.info.text,
      bgColor: colors.status.info.light,
      borderColor: colors.status.info.border,
    };
  }
  return {
    label: 'Not Checked In',
    dotColor: colors.mutedForeground,
    textColor: colors.secondaryText,
    bgColor: colors.lightGrayBg,
    borderColor: colors.border,
  };
};

export function TodayAttendanceCard({
  attendance,
  loading = false,
  submitting = false,
  onCheckIn,
  onCheckOut,
  fullHeight = false,
  sx: sxProp,
}) {
  const checkInVal = attendance?.checkIn || attendance?.checkInTime || null;
  const checkOutVal = attendance?.checkOut || attendance?.checkOutTime || null;
  const statusUpper = String(attendance?.status || '').toUpperCase();
  const isOnLeave = !checkInVal && statusUpper === 'ON_LEAVE';
  const isAbsent = !checkInVal && statusUpper === 'ABSENT';
  const isHalfDay = statusUpper === 'HALF_DAY';
  const isCheckedOut = Boolean(checkInVal && checkOutVal);
  const isCheckedIn = !isCheckedOut && !isAbsent && !isOnLeave && Boolean(checkInVal);
  const hasUnpunchedRecord =
    Boolean(attendance) && !checkInVal && !isAbsent && !isOnLeave;

  const punchKey = `${checkInVal || ''}|${checkOutVal || ''}`;
  const [timerNowMs, setTimerNowMs] = useState(() => Date.now());
  const [notesState, setNotesState] = useState(() => ({
    key: punchKey,
    value: '',
  }));
  const [confirmCheckOutOpen, setConfirmCheckOutOpen] = useState(false);

  const notes = notesState.key === punchKey ? notesState.value : '';
  const setNotes = (value) => setNotesState({ key: punchKey, value });

  useEffect(() => {
    if (!isCheckedIn) {
      return undefined;
    }
    const syncId = setTimeout(() => setTimerNowMs(Date.now()), 0);
    const intervalId = setInterval(() => {
      setTimerNowMs(Date.now());
    }, 1000);
    return () => {
      clearTimeout(syncId);
      clearInterval(intervalId);
    };
  }, [isCheckedIn]);

  const timerDisplay = useMemo(() => {
    if (!checkInVal) {
      return '00h 00m 00s';
    }
    const startMs = new Date(checkInVal).getTime();
    if (Number.isNaN(startMs)) {
      return '00h 00m 00s';
    }
    if (isCheckedOut) {
      if (checkOutVal) {
        const endMs = new Date(checkOutVal).getTime();
        if (!Number.isNaN(endMs)) {
          return formatTimerHms(endMs - startMs);
        }
      }
      if (attendance?.workingMinutes) {
        return formatTimerHms(attendance.workingMinutes * 60000);
      }
    }
    return formatTimerHms(timerNowMs - startMs);
  }, [
    attendance?.workingMinutes,
    checkInVal,
    checkOutVal,
    isCheckedOut,
    timerNowMs,
  ]);

  const resolvedWorkingMinutes = (() => {
    if (typeof attendance?.workingMinutes === 'number' && attendance.workingMinutes > 0) {
      return attendance.workingMinutes;
    }
    if (checkInVal && checkOutVal) {
      const startMs = new Date(checkInVal).getTime();
      const endMs = new Date(checkOutVal).getTime();
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
        return Math.floor((endMs - startMs) / 60000);
      }
    }
    return 0;
  })();

  const badge = getStatusBadgeMeta({
    isCheckedOut,
    isHalfDay,
    isCheckedIn,
    isAbsent,
    isOnLeave,
    hasUnpunchedRecord,
  });

  const canPunch = !isCheckedOut && !isAbsent && !isOnLeave && !hasUnpunchedRecord;

  const handlePrimaryPunch = () => {
    const trimmedNotes = notes.trim();
    const payload = trimmedNotes ? { notes: trimmedNotes } : {};
    if (isCheckedIn) {
      setConfirmCheckOutOpen(true);
      return;
    }
    onCheckIn?.(payload);
  };

  const handleConfirmCheckOut = () => {
    const trimmedNotes = notes.trim();
    const payload = trimmedNotes ? { notes: trimmedNotes } : {};
    setConfirmCheckOutOpen(false);
    onCheckOut?.(payload);
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.25, sm: 3 },
        borderRadius: '16px',
        backgroundColor: colors.card,
        border: `1px solid ${colors.border}`,
        boxShadow: '0 2px 6px rgba(15,23,42,0.03)',
        height: fullHeight ? '100%' : 'auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
        ...sxProp,
      }}
    >
      <Stack spacing={2} sx={{ height: '100%', justifyContent: 'space-between' }}>
        <FeatureCardHeader
          icon={AccessTimeRounded}
          title="Today's Attendance"
          subtitle={formatDayFull(new Date(timerNowMs))}
          rightContent={
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.5,
                py: 0.5,
                borderRadius: '999px',
                backgroundColor: badge.bgColor,
                border: `1px solid ${badge.borderColor}`,
                flexShrink: 0,
              }}
            >
              <Box
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  backgroundColor: badge.dotColor,
                }}
              />
              <AppText
                variant="caption"
                sx={{
                  fontWeight: 700,
                  color: badge.textColor,
                  lineHeight: 1.2,
                }}
              >
                {badge.label}
              </AppText>
            </Box>
          }
        />

        {/* Live Timer Panel */}
        <Box
          sx={{
            backgroundColor: colors.background,
            borderRadius: '12px',
            border: `1px solid ${colors.border}`,
            px: 2,
            py: { xs: 1.75, sm: 2 },
            textAlign: 'center',
          }}
        >
          {loading ? (
            <AppSkeleton count={2} height={24} />
          ) : (
            <>
              <AppText
                variant="caption"
                sx={{
                  color: colors.secondaryText,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  display: 'block',
                }}
              >
                {isCheckedIn
                  ? 'TIMER RUNNING'
                  : isCheckedOut
                    ? 'TOTAL WORKING TIME'
                    : 'WORKING TIMER'}
              </AppText>
              <AppText
                sx={{
                  mt: 0.5,
                  fontWeight: 800,
                  color: colors.foreground,
                  fontSize: { xs: '1.45rem', sm: '1.75rem' },
                  letterSpacing: '0.04em',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {timerDisplay}
              </AppText>
            </>
          )}
        </Box>

        {/* Check-in, Check-out & Working Duration Grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: isCheckedOut
                ? 'repeat(3, minmax(0, 1fr))'
                : 'repeat(2, minmax(0, 1fr))',
            },
            gap: 1.5,
          }}
        >
          <FeatureStatTile
            label="Check-in Time"
            value={checkInVal ? formatTime12h(checkInVal) : '—'}
          />

          <FeatureStatTile
            label="Check-out Time"
            value={checkOutVal ? formatTime12h(checkOutVal) : '—'}
          />

          {isCheckedOut && (
            <FeatureStatTile
              label="Working Duration"
              value={resolvedWorkingMinutes > 0 ? formatDuration(resolvedWorkingMinutes) : '0m'}
            />
          )}
        </Box>

        {attendance?.notes ? (
          <AppText variant="caption" sx={{ color: colors.secondaryText }}>
            Note: {attendance.notes}
          </AppText>
        ) : null}

        {/* Optional Note + Action Button */}
        {canPunch && (
          <Stack spacing={1.25}>
            <AppInput
              size="small"
              fullWidth
              placeholder={
                isCheckedIn
                  ? 'Optional check-out note...'
                  : 'Optional check-in note...'
              }
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={loading || submitting}
              slotProps={{ htmlInput: { maxLength: 300 } }}
            />
            <AppButton
              variant={isCheckedIn ? 'danger' : 'primary'}
              fullWidth
              loading={submitting}
              disabled={loading || submitting}
              startIcon={isCheckedIn ? <LogoutRounded /> : <LoginRounded />}
              onClick={handlePrimaryPunch}
            >
              {isCheckedIn ? 'Check Out' : 'Check In'}
            </AppButton>
          </Stack>
        )}

        <ConfirmDialog
          open={confirmCheckOutOpen}
          title="Confirm Check Out"
          message="Are you sure you want to check out? This ends your shift punch for today."
          confirmLabel="Check Out"
          danger={true}
          submitting={submitting}
          onConfirm={handleConfirmCheckOut}
          onClose={() => setConfirmCheckOutOpen(false)}
        />
      </Stack>
    </Paper>
  );
}

export default TodayAttendanceCard;
