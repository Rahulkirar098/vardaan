import { useEffect, useMemo, useState } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import {
  AccessTimeRounded,
  LoginRounded,
  LogoutRounded,
} from '@mui/icons-material';
import { colors } from '../../../theme/tokens';
import { formatDayFull, formatDuration, formatTime12h } from '../../../utils/dateUtils';
import { AppButton } from '../../common';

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
  isCheckedIn,
  isAbsent,
  hasUnpunchedRecord,
}) => {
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
  const isAbsent = !checkInVal && statusUpper === 'ABSENT';
  const isCheckedOut =
    Boolean(checkInVal && checkOutVal) || statusUpper === 'CHECKED_OUT';
  const isCheckedIn = !isCheckedOut && !isAbsent && Boolean(checkInVal);
  const hasUnpunchedRecord = Boolean(attendance) && !checkInVal && !isAbsent;

  const [timerNowMs, setTimerNowMs] = useState(() => Date.now());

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
    isCheckedIn,
    isAbsent,
    hasUnpunchedRecord,
  });

  const canPunch = !isCheckedOut && !isAbsent && !hasUnpunchedRecord;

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
        {/* Header Row */}
        <Box
          sx={{
            display: 'flex',
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
          }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: '10px',
                backgroundColor: colors.lightGrayBg,
                color: colors.primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <AccessTimeRounded fontSize="small" />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  color: colors.foreground,
                  fontSize: { xs: '1.05rem', sm: '1.15rem' },
                  lineHeight: 1.25,
                }}
              >
                Today&apos;s Attendance
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: colors.secondaryText, fontWeight: 500 }}
              >
                {formatDayFull(new Date())}
              </Typography>
            </Box>
          </Stack>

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
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: badge.textColor,
                lineHeight: 1.2,
              }}
            >
              {badge.label}
            </Typography>
          </Box>
        </Box>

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
          <Typography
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
          </Typography>
          <Typography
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
          </Typography>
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
          <Box
            sx={{
              backgroundColor: colors.background,
              borderRadius: '12px',
              px: 2,
              py: 1.25,
            }}
          >
            <Typography
              variant="caption"
              sx={{ color: colors.secondaryText, display: 'block' }}
            >
              Check-in Time
            </Typography>
            <Typography
              variant="body1"
              sx={{ fontWeight: 700, color: colors.foreground, mt: 0.25 }}
            >
              {checkInVal ? formatTime12h(checkInVal) : '—'}
            </Typography>
          </Box>

          <Box
            sx={{
              backgroundColor: colors.background,
              borderRadius: '12px',
              px: 2,
              py: 1.25,
            }}
          >
            <Typography
              variant="caption"
              sx={{ color: colors.secondaryText, display: 'block' }}
            >
              Check-out Time
            </Typography>
            <Typography
              variant="body1"
              sx={{ fontWeight: 700, color: colors.foreground, mt: 0.25 }}
            >
              {checkOutVal ? formatTime12h(checkOutVal) : '—'}
            </Typography>
          </Box>

          {isCheckedOut && (
            <Box
              sx={{
                backgroundColor: colors.background,
                borderRadius: '12px',
                px: 2,
                py: 1.25,
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: colors.secondaryText, display: 'block' }}
              >
                Working Duration
              </Typography>
              <Typography
                variant="body1"
                sx={{ fontWeight: 700, color: colors.foreground, mt: 0.25 }}
              >
                {resolvedWorkingMinutes > 0 ? formatDuration(resolvedWorkingMinutes) : '0m'}
              </Typography>
            </Box>
          )}
        </Box>

        {/* Action Button */}
        {canPunch && (
          <AppButton
            variant={isCheckedIn ? 'danger' : 'primary'}
            fullWidth
            loading={submitting}
            disabled={loading || submitting}
            startIcon={isCheckedIn ? <LogoutRounded /> : <LoginRounded />}
            onClick={isCheckedIn ? onCheckOut : onCheckIn}
          >
            {isCheckedIn ? 'Check Out' : 'Check In'}
          </AppButton>
        )}
      </Stack>
    </Paper>
  );
}

export default TodayAttendanceCard;
