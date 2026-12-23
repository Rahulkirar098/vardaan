import React from 'react';
import { View } from 'react-native';
import { Clock, LogIn, LogOut } from 'lucide-react-native';
import {
  AppAlert,
  AppButton,
  AppCard,
  AppConfirmDialog,
  AppIcon,
  AppInput,
  AppSkeleton,
  AppText,
  type AppBadgeVariant,
} from '../../common';
import type { AttendanceRecord } from '../../../services/api';
import { colors } from '../../../theme';
import {
  formatDisplayDate,
  formatHoursMinutes,
  formatTime12h,
  formatTimerHms,
} from '../../../utils';
import { FeatureCardHeader, featureStyles } from '../shared';
import styles from './styles';

export interface TodayAttendanceCardProps {
  attendance: AttendanceRecord | null;
  isLoading?: boolean;
  isActionLoading: boolean;
  actionFeedback: { type: 'success' | 'error'; message: string } | null;
  onCheckIn: (payload?: { notes?: string }) => void;
  onCheckOut: (payload?: { notes?: string }) => void;
  testIDPrefix?: string;
}

export function TodayAttendanceCard({
  attendance,
  isLoading = false,
  isActionLoading,
  actionFeedback,
  onCheckIn,
  onCheckOut,
  testIDPrefix = 'overview',
}: TodayAttendanceCardProps) {
  const checkInVal = attendance?.checkIn ?? null;
  const checkOutVal = attendance?.checkOut ?? null;
  const statusUpper = String(attendance?.status ?? '').toUpperCase();
  const isOnLeave = !checkInVal && statusUpper === 'ON_LEAVE';
  const isAbsent = !checkInVal && statusUpper === 'ABSENT';
  const isHalfDay = statusUpper === 'HALF_DAY';
  const isCheckedOut = Boolean(checkInVal && checkOutVal);
  const isCheckedIn = !isCheckedOut && !isAbsent && !isOnLeave && Boolean(checkInVal);
  const hasUnpunchedRecord =
    Boolean(attendance) && !checkInVal && !isAbsent && !isOnLeave;

  const punchKey = `${checkInVal ?? ''}|${checkOutVal ?? ''}`;
  const [timerNowMs, setTimerNowMs] = React.useState(() => Date.now());
  const [notesState, setNotesState] = React.useState(() => ({
    key: punchKey,
    value: '',
  }));
  const [confirmCheckOutOpen, setConfirmCheckOutOpen] = React.useState(false);

  const notes = notesState.key === punchKey ? notesState.value : '';
  const setNotes = (value: string) => setNotesState({ key: punchKey, value });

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

  const resolvedWorkingMinutes = React.useMemo(() => {
    if (
      typeof attendance?.workingMinutes === 'number' &&
      attendance.workingMinutes > 0
    ) {
      return attendance.workingMinutes;
    }
    if (checkInVal && checkOutVal) {
      const startMs = new Date(checkInVal).getTime();
      const endMs = new Date(checkOutVal).getTime();
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
        return Math.floor((endMs - startMs) / 60_000);
      }
    }
    return 0;
  }, [attendance?.workingMinutes, checkInVal, checkOutVal]);

  const badge: { label: string; variant: AppBadgeVariant } =
    isCheckedOut && isHalfDay
      ? { label: 'Half Day', variant: 'warning' }
      : isCheckedOut
        ? { label: 'Present', variant: 'success' }
        : isCheckedIn
          ? { label: 'Running', variant: 'info' }
          : isOnLeave
            ? { label: 'On Leave', variant: 'info' }
            : isAbsent
              ? { label: 'Absent', variant: 'error' }
              : hasUnpunchedRecord
                ? { label: 'Recorded', variant: 'info' }
                : { label: 'Not Checked In', variant: 'neutral' };

  const canPunch = !isCheckedOut && !isAbsent && !isOnLeave && !hasUnpunchedRecord;

  const handlePrimaryPunch = () => {
    const trimmedNotes = notes.trim();
    const payload = trimmedNotes ? { notes: trimmedNotes } : undefined;
    if (isCheckedIn) {
      setConfirmCheckOutOpen(true);
      return;
    }
    onCheckIn(payload);
  };

  const handleConfirmCheckOut = () => {
    const trimmedNotes = notes.trim();
    const payload = trimmedNotes ? { notes: trimmedNotes } : undefined;
    setConfirmCheckOutOpen(false);
    onCheckOut(payload);
  };

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={featureStyles.cardSurface}
      testID={`${testIDPrefix}-attendance-card`}
      variant="elevated"
    >
      <View style={featureStyles.sectionBody}>
        <FeatureCardHeader
          badgeLabel={badge.label}
          badgeShowDot
          badgeTestID={`${testIDPrefix}-attendance-status-badge`}
          badgeVariant={badge.variant}
          icon={Clock}
          rightText={formatDisplayDate(new Date(timerNowMs))}
          title="Today's Attendance"
        />

        {actionFeedback ? (
          <AppAlert
            message={actionFeedback.message}
            testID={`${testIDPrefix}-attendance-feedback-${actionFeedback.type}`}
            variant={actionFeedback.type}
          />
        ) : null}

        <View style={styles.timerPanel}>
          {isLoading ? (
            <AppSkeleton borderRadius="md" height={40} />
          ) : (
            <>
              <AppText color="textSecondary" variant="caption" weight="semibold">
                {isCheckedIn
                  ? 'TIMER RUNNING'
                  : isCheckedOut
                    ? 'TOTAL WORKING TIME'
                    : 'WORKING TIMER'}
              </AppText>
              <AppText
                style={styles.timerValue}
                testID={`${testIDPrefix}-working-timer`}
                variant="h2"
                weight="bold"
              >
                {timerDisplay}
              </AppText>
            </>
          )}
        </View>

        <View style={styles.timePairRow}>
          <View style={styles.timeBox}>
            <AppText color="textSecondary" variant="caption">
              Check-in Time
            </AppText>
            <AppText
              color="primaryDark"
              testID={`${testIDPrefix}-checkin-time`}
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
              testID={`${testIDPrefix}-checkout-time`}
              variant="body"
              weight="bold"
            >
              {formatTime12h(checkOutVal)}
            </AppText>
          </View>

          {isCheckedOut ? (
            <View style={styles.timeBox}>
              <AppText color="textSecondary" variant="caption">
                Working Duration
              </AppText>
              <AppText
                color="primaryDark"
                testID={`${testIDPrefix}-working-duration`}
                variant="body"
                weight="bold"
              >
                {formatHoursMinutes(resolvedWorkingMinutes)}
              </AppText>
            </View>
          ) : null}
        </View>

        {attendance?.notes ? (
          <AppText color="textSecondary" variant="caption">
            {`Note: ${attendance.notes}`}
          </AppText>
        ) : null}

        {canPunch ? (
          <View style={featureStyles.sectionBody}>
            <AppInput
              disabled={isLoading || isActionLoading}
              maxLength={300}
              onChangeText={setNotes}
              placeholder={
                isCheckedIn
                  ? 'Optional check-out note...'
                  : 'Optional check-in note...'
              }
              testID={`${testIDPrefix}-attendance-notes-input`}
              value={notes}
            />
            <AppButton
              accessibilityLabel={isCheckedIn ? 'Check Out' : 'Check In'}
              disabled={isLoading || isActionLoading}
              fullWidth
              leftIcon={
                <AppIcon
                  color={colors.white}
                  icon={isCheckedIn ? LogOut : LogIn}
                  size="sm"
                />
              }
              loading={isActionLoading}
              onPress={handlePrimaryPunch}
              size="medium"
              testID={
                isCheckedIn
                  ? `${testIDPrefix}-checkout-button`
                  : `${testIDPrefix}-checkin-button`
              }
              title={isCheckedIn ? 'Check Out' : 'Check In'}
              variant={isCheckedIn ? 'danger' : 'primary'}
            />
          </View>
        ) : null}
      </View>

      <AppConfirmDialog
        cancelLabel="Cancel"
        confirmLabel="Check Out"
        confirmTestID={`${testIDPrefix}-checkout-confirm-dialog-confirm`}
        description="Are you sure you want to check out? This ends your shift punch for today."
        destructive
        loading={isActionLoading}
        onClose={() => setConfirmCheckOutOpen(false)}
        onConfirm={handleConfirmCheckOut}
        testID={`${testIDPrefix}-checkout-confirm-dialog`}
        title="Confirm Check Out"
        visible={confirmCheckOutOpen}
      />
    </AppCard>
  );
}

export default TodayAttendanceCard;
