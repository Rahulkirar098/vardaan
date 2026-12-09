import React from 'react';
import { View } from 'react-native';
import { Clock, LogIn, LogOut } from 'lucide-react-native';
import {
  AppAlert,
  AppButton,
  AppCard,
  AppIcon,
  AppText,
  type AppBadgeVariant,
} from '../../../../components/common';
import type { AttendanceRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatTime12h, formatTimerHms } from '../../../../utils';
import styles from '../styles';
import OverviewCardHeader from './OverviewCardHeader';

export interface TodayAttendanceCardProps {
  attendance: AttendanceRecord | null;
  isActionLoading: boolean;
  actionFeedback: { type: 'success' | 'error'; message: string } | null;
  onCheckIn: () => void;
  onCheckOut: () => void;
}

export function TodayAttendanceCard({
  attendance,
  isActionLoading,
  actionFeedback,
  onCheckIn,
  onCheckOut,
}: TodayAttendanceCardProps) {
  const checkInVal = attendance?.checkIn ?? attendance?.checkInTime ?? null;
  const checkOutVal = attendance?.checkOut ?? attendance?.checkOutTime ?? null;
  const statusUpper = String(attendance?.status ?? '').toUpperCase();
  const isAbsent = !checkInVal && statusUpper === 'ABSENT';
  const isCheckedOut =
    Boolean(checkInVal && checkOutVal) || statusUpper === 'CHECKED_OUT';
  const isCheckedIn = !isCheckedOut && !isAbsent && Boolean(checkInVal);

  const [timerNowMs, setTimerNowMs] = React.useState(() => Date.now());

  React.useEffect(() => {
    if (!isCheckedIn) {
      return;
    }
    setTimerNowMs(Date.now());
    const intervalId = setInterval(() => {
      setTimerNowMs(Date.now());
    }, 1000);
    return () => {
      clearInterval(intervalId);
    };
  }, [isCheckedIn]);

  const timerDisplay = React.useMemo(() => {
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
        return formatTimerHms(attendance.workingMinutes * 60_000);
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

  const badge: { label: string; variant: AppBadgeVariant } = isCheckedOut
    ? { label: 'Present', variant: 'success' }
    : isCheckedIn
      ? { label: 'Running', variant: 'info' }
      : isAbsent
        ? { label: 'Absent', variant: 'error' }
        : { label: 'Not Checked In', variant: 'neutral' };

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID="overview-attendance-card"
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <OverviewCardHeader
          badgeLabel={badge.label}
          badgeShowDot
          badgeTestID="overview-attendance-status-badge"
          badgeVariant={badge.variant}
          icon={Clock}
          title="Today's Attendance"
        />

        {actionFeedback ? (
          <AppAlert
            message={actionFeedback.message}
            testID={`overview-attendance-feedback-${actionFeedback.type}`}
            variant={actionFeedback.type}
          />
        ) : null}

        <View style={styles.timerPanel}>
          <AppText color="textSecondary" variant="caption" weight="semibold">
            {isCheckedIn
              ? 'TIMER RUNNING'
              : isCheckedOut
                ? 'TOTAL WORKING TIME'
                : 'WORKING TIMER'}
          </AppText>
          <AppText
            style={styles.timerValue}
            testID="overview-working-timer"
            variant="h2"
            weight="bold"
          >
            {timerDisplay}
          </AppText>
        </View>

        <View style={styles.timePairRow}>
          <View style={styles.timeBox}>
            <AppText color="textSecondary" variant="caption">
              Check-in Time
            </AppText>
            <AppText
              color="primaryDark"
              testID="overview-checkin-time"
              variant="body"
              weight="bold"
            >
              {formatTime12h(checkInVal)}
            </AppText>
          </View>

          <View style={styles.timeBox}>
            <AppText color="textSecondary" variant="caption">
              Check-out Time
            </AppText>
            <AppText
              color="primaryDark"
              testID="overview-checkout-time"
              variant="body"
              weight="bold"
            >
              {formatTime12h(checkOutVal)}
            </AppText>
          </View>
        </View>

        {!isCheckedOut && !isAbsent ? (
          <AppButton
            accessibilityLabel={isCheckedIn ? 'Check Out' : 'Check In'}
            disabled={isActionLoading}
            fullWidth
            leftIcon={
              <AppIcon
                color={colors.white}
                icon={isCheckedIn ? LogOut : LogIn}
                size="sm"
              />
            }
            loading={isActionLoading}
            onPress={isCheckedIn ? onCheckOut : onCheckIn}
            size="medium"
            testID={
              isCheckedIn
                ? 'overview-checkout-button'
                : 'overview-checkin-button'
            }
            title={isCheckedIn ? 'Check Out' : 'Check In'}
            variant={isCheckedIn ? 'danger' : 'primary'}
          />
        ) : null}
      </View>
    </AppCard>
  );
}

export default TodayAttendanceCard;
