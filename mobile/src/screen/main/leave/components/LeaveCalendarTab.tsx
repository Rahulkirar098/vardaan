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
}

const CALENDAR_LEGEND: readonly AppCalendarLegendItem[] = [
  { label: 'Approved Leave', color: 'success' },
  { label: 'Pending Leave', color: 'warning' },
  { label: 'Rejected Leave', color: 'error' },
  { label: 'Today / Selected Date', color: 'info' },
];

function mapLeaveStatusToCalendarStatus(status?: string): AppCalendarEventStatus {
  const lower = String(status || '').toLowerCase();
  if (lower === 'approved') return 'approved';
  if (lower === 'pending') return 'pending';
  if (lower === 'rejected') return 'rejected';
  return 'neutral';
}

export function LeaveCalendarTab({ leaves }: LeaveCalendarTabProps) {
  const [selectedDateKey, setSelectedDateKey] = React.useState<string>(() =>
    getLocalDateKey(new Date()),
  );

  const calendarEvents = React.useMemo<AppCalendarEvent[]>(
    () =>
      leaves
        .filter(item => String(item.status || '').toLowerCase() !== 'cancelled')
        .map(item => ({
          id: getLeaveRecordId(item),
          startDate: item.startDate,
          endDate: item.endDate || item.startDate,
          status: mapLeaveStatusToCalendarStatus(item.status),
        })),
    [leaves],
  );

  const leavesByDate = React.useMemo(() => {
    const map = new Map<string, LeaveRecord[]>();

    leaves.forEach(item => {
      if (String(item.status || '').toLowerCase() === 'cancelled') return;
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
  }, [leaves]);

  const activeLeaves = React.useMemo(
    () =>
      leaves
        .filter(item => String(item.status || '').toLowerCase() !== 'cancelled')
        .sort((a, b) => {
          const timeA = new Date(a.startDate).getTime() || 0;
          const timeB = new Date(b.startDate).getTime() || 0;
          return timeA - timeB;
        }),
    [leaves],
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
        legend={CALENDAR_LEGEND}
        onDateSelect={dateStr => setSelectedDateKey(dateStr)}
        selectedDate={selectedDateKey}
        testID="leave-calendar"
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
