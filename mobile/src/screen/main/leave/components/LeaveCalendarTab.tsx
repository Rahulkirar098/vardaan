import React from 'react';
import { Pressable, View } from 'react-native';
import { CalendarX2, Users } from 'lucide-react-native';
import {
  AppAvatar,
  AppCalendar,
  AppCard,
  AppEmptyState,
  AppIcon,
  AppText,
  type AppCalendarEvent,
  type AppCalendarEventStatus,
  type AppCalendarLegendItem,
} from '../../../../components/common';
import type { LeaveRecord } from '../../../../services/api';
import { colors } from '../../../../theme';
import { formatDisplayDate, getLocalDateKey, pad2 } from '../../../../utils';
import styles from '../styles';
import {
  getLeaveEmployeeMeta,
  getLeaveEmployeeName,
  getLeaveRecordId,
  getLeaveTypeMeta,
  LeaveStatusBadge,
} from './LeaveStatusBadge';

export interface LeaveCalendarTabProps {
  leaves: readonly LeaveRecord[];
  canViewPending?: boolean;
  month?: number;
  year?: number;
  onMonthChange?: (year: number, month: number) => void;
}

function mapLeaveStatusToCalendarStatus(status?: string): AppCalendarEventStatus {
  const lower = String(status || '').toLowerCase();
  if (lower === 'approved') return 'approved';
  if (lower === 'pending') return 'pending';
  return 'neutral';
}

export function LeaveCalendarTab({
  leaves,
  canViewPending = false,
  month,
  year,
  onMonthChange,
}: LeaveCalendarTabProps) {
  const [selectedDateKey, setSelectedDateKey] = React.useState<string>(() =>
    getLocalDateKey(new Date()),
  );

  const visibleLeaves = React.useMemo(
    () =>
      leaves.filter(item => {
        const status = String(item.status || '').toLowerCase();
        if (status === 'approved') return true;
        return canViewPending && status === 'pending';
      }),
    [leaves, canViewPending],
  );

  const calendarLegend = React.useMemo<readonly AppCalendarLegendItem[]>(() => {
    const items: AppCalendarLegendItem[] = [
      { label: 'Approved Leave', color: 'success' },
    ];
    if (canViewPending) {
      items.push({ label: 'Pending Leave', color: 'warning' });
    }
    items.push({ label: 'Today / Selected Date', color: 'info' });
    return items;
  }, [canViewPending]);

  const calendarEvents = React.useMemo<AppCalendarEvent[]>(
    () =>
      visibleLeaves.map(item => ({
        id: getLeaveRecordId(item),
        startDate: item.startDate,
        endDate: item.endDate || item.startDate,
        status: mapLeaveStatusToCalendarStatus(item.status),
      })),
    [visibleLeaves],
  );

  const leavesByDate = React.useMemo(() => {
    const map = new Map<string, LeaveRecord[]>();

    visibleLeaves.forEach(item => {
      const startKey = getLocalDateKey(item.startDate);
      const endKey = getLocalDateKey(item.endDate || item.startDate);
      if (!startKey || !endKey) return;

      const [sy, sm, sd] = startKey.split('-').map(Number);
      const [ey, em, ed] = endKey.split('-').map(Number);
      const cursor = new Date(sy, sm - 1, sd);
      const end = new Date(ey, em - 1, ed);
      if (Number.isNaN(cursor.getTime()) || Number.isNaN(end.getTime())) return;

      while (cursor <= end) {
        const key = `${cursor.getFullYear()}-${pad2(cursor.getMonth() + 1)}-${pad2(cursor.getDate())}`;
        const list = map.get(key);
        if (list) {
          list.push(item);
        } else {
          map.set(key, [item]);
        }
        cursor.setDate(cursor.getDate() + 1);
      }
    });

    return map;
  }, [visibleLeaves]);

  const activeLeaves = React.useMemo(
    () =>
      [...visibleLeaves].sort((a, b) => {
        const timeA = new Date(a.startDate).getTime() || 0;
        const timeB = new Date(b.startDate).getTime() || 0;
        return timeA - timeB;
      }),
    [visibleLeaves],
  );

  const selectedDateLeaves = leavesByDate.get(selectedDateKey) ?? [];

  const renderLeaveItem = (leave: LeaveRecord, idx: number, selectable = false) => {
    const recordId = getLeaveRecordId(leave) || String(idx);
    const employeeName = getLeaveEmployeeName(leave);
    const employeeMeta = getLeaveEmployeeMeta(leave);
    const typeMeta = getLeaveTypeMeta(leave.leaveType);
    const totalDays = leave.totalDays ?? 1;
    const startKey = getLocalDateKey(leave.startDate);

    const cardContent = (
      <View style={styles.detailPanel}>
        <View style={styles.rowBetweenWrap}>
          <View style={styles.rowStartCenter}>
            <AppAvatar name={employeeName} size="small" />
            <View style={styles.flexText}>
              <AppText
                color="primaryDark"
                numberOfLines={1}
                variant="bodySmall"
                weight="bold"
              >
                {employeeName}
              </AppText>
              <AppText
                color="textSecondary"
                numberOfLines={1}
                variant="caption"
              >
                {employeeMeta} • {typeMeta.label}
              </AppText>
            </View>
          </View>
          <LeaveStatusBadge status={leave.status} />
        </View>

        <View style={styles.rowBetweenWrap}>
          <AppText color="textSecondary" variant="caption">
            {formatDisplayDate(leave.startDate)} →{' '}
            {formatDisplayDate(leave.endDate)}
          </AppText>
          <AppText
            color="primaryDark"
            variant="caption"
            weight="bold"
          >
            {totalDays} {totalDays === 1 ? 'Day' : 'Days'}
            {leave.isHalfDay
              ? ` (${leave.halfDaySession === 'SECOND_HALF' ? '2nd Half' : '1st Half'})`
              : ''}
          </AppText>
        </View>
      </View>
    );

    if (selectable && startKey) {
      return (
        <Pressable
          key={recordId}
          accessibilityRole="button"
          onPress={() => setSelectedDateKey(startKey)}
          testID={`leave-scheduled-item-${recordId}`}
        >
          {cardContent}
        </Pressable>
      );
    }

    return <View key={recordId}>{cardContent}</View>;
  };

  return (
    <View style={styles.sectionBody} testID="leave-tab-panel-calendar">
      <AppCalendar
        events={calendarEvents}
        legend={calendarLegend}
        month={month}
        onDateSelect={dateStr => setSelectedDateKey(dateStr)}
        onMonthChange={onMonthChange}
        selectedDate={selectedDateKey}
        testID="leave-calendar"
        year={year}
      />

      <AppCard
        padding="lg"
        radius="xl"
        style={styles.cardSurface}
        variant="elevated"
      >
        <View style={styles.sectionBody}>
          <View style={styles.rowStartCenter}>
            <AppIcon color={colors.primary} icon={Users} size="md" />
            <View style={styles.flexText}>
              <AppText color="primaryDark" variant="h3" weight="bold">
                Who&apos;s On Leave
              </AppText>
              <AppText color="textSecondary" variant="bodySmall">
                People on leave for {formatDisplayDate(selectedDateKey)}
              </AppText>
            </View>
          </View>

          {selectedDateLeaves.length === 0 ? (
            <View style={styles.sectionBody}>
              <AppEmptyState
                description={
                  activeLeaves.length > 0
                    ? 'Tap a highlighted date on the calendar or select a scheduled leave below.'
                    : undefined
                }
                icon={
                  <AppIcon
                    color={colors.textDisabled}
                    icon={CalendarX2}
                    size="xl"
                  />
                }
                testID="leave-whos-on-leave-empty"
                title="No one is on leave for this date."
              />

              {activeLeaves.length > 0 ? (
                <View
                  style={styles.groupList}
                  testID="leave-scheduled-list"
                >
                  <AppText color="textSecondary" variant="caption" weight="bold">
                    {`SCHEDULED LEAVES (${activeLeaves.length})`}
                  </AppText>
                  {activeLeaves.map((leave, idx) =>
                    renderLeaveItem(leave, idx, true),
                  )}
                </View>
              ) : null}
            </View>
          ) : (
            <View style={styles.groupList} testID="leave-whos-on-leave-list">
              {selectedDateLeaves.map((leave, idx) =>
                renderLeaveItem(leave, idx, false),
              )}
            </View>
          )}
        </View>
      </AppCard>
    </View>
  );
}
