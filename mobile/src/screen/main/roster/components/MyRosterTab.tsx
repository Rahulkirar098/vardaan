import React from 'react';
import { View } from 'react-native';
import { CalendarDays, Clock, MapPin } from 'lucide-react-native';
import {
  AppBadge,
  AppButton,
  AppCalendar,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppSkeleton,
  AppText,
  type AppCalendarEvent,
} from '../../../../components/common';
import type { MyRosterAssignment } from '../../../../services/api';
import { colors } from '../../../../theme';
import {
  formatDisplayDate,
  formatTime12h,
  getLocalDateKey,
} from '../../../../utils';
import styles from '../styles';
import { getRosterDateKey, parseLocalDateKey } from './RosterHelpers';

export interface MyRosterTabProps {
  assignments: readonly MyRosterAssignment[];
  selectedDate: string;
  loading: boolean;
  error: string | null;
  onSelectDate: (dateKey: string) => void;
  onRetry: () => void;
}

export function MyRosterTab({
  assignments,
  selectedDate,
  loading,
  error,
  onSelectDate,
  onRetry,
}: MyRosterTabProps) {
  const [listFilter, setListFilter] = React.useState<'upcoming' | 'past' | 'all'>(
    'upcoming',
  );
  const todayKey = getLocalDateKey(new Date());

  const calendarEvents: AppCalendarEvent[] = React.useMemo(
    () =>
      assignments.map((ass, index) => ({
        id: ass.id || ass._id || `my-roster-${index}`,
        date: getRosterDateKey(ass.date),
        status: 'info',
      })),
    [assignments],
  );

  const selectedDayAssignments = React.useMemo(
    () => assignments.filter(a => getRosterDateKey(a.date) === selectedDate),
    [assignments, selectedDate],
  );

  const filteredScheduleList = React.useMemo(() => {
    const filtered = assignments.filter(item => {
      const d = getRosterDateKey(item.date);
      if (listFilter === 'upcoming') return d >= todayKey;
      if (listFilter === 'past') return d < todayKey;
      return true;
    });
    return listFilter === 'past' ? [...filtered].reverse() : filtered;
  }, [assignments, listFilter, todayKey]);

  const calendarInitialDate = React.useMemo(
    () => parseLocalDateKey(selectedDate) ?? new Date(),
    [selectedDate],
  );

  const nextAssignment = React.useMemo(() => {
    return (
      assignments.find(item => getRosterDateKey(item.date) >= todayKey) ?? null
    );
  }, [assignments, todayKey]);

  return (
    <View style={styles.sectionBody}>
      <View style={styles.rowBetweenWrap}>
        <View style={styles.flexText}>
          <AppText variant="h3" weight="bold">
            Your Duty Schedule
          </AppText>
          <AppText variant="caption" color="textSecondary">
            Upcoming and past duties in one calendar. Tap any date to inspect shifts.
          </AppText>
        </View>
        <AppBadge
          label={`${assignments.length} total ${assignments.length === 1 ? 'duty' : 'duties'}`}
          variant="info"
        />
      </View>

      {error ? (
        <AppErrorState
          title="Unable to load your roster"
          message={error}
          onRetry={onRetry}
          testID="my-roster-error"
        />
      ) : loading ? (
        <View style={styles.skeletonWrap}>
          <AppSkeleton variant="rectangular" height={120} />
          <AppSkeleton variant="rectangular" height={240} />
        </View>
      ) : assignments.length === 0 ? (
        <AppEmptyState
          icon={
            <AppIcon
              icon={CalendarDays}
              size="xl"
              color={colors.textSecondary}
            />
          }
          title="No published duties yet"
          description="Your upcoming and past shifts will appear here when published rosters assign duties to you."
          testID="my-roster-empty"
        />
      ) : (
        <View style={styles.listStack}>
          {nextAssignment ? (
            <View style={styles.nextDutyCard} testID="my-roster-next-duty">
              <AppText variant="caption" weight="bold" color="info">
                NEXT DUTY
              </AppText>
              <AppText variant="body" weight="bold">
                {`${nextAssignment.shiftTitle} — ${nextAssignment.dutyArea}`}
              </AppText>
              <AppText variant="bodySmall" color="textSecondary">
                {`${formatDisplayDate(getRosterDateKey(nextAssignment.date))} • ${formatTime12h(nextAssignment.startTime)} – ${formatTime12h(nextAssignment.endTime)}`}
              </AppText>
              {nextAssignment.rosterTitle ? (
                <AppText variant="caption" color="textSecondary">
                  {`Roster: ${nextAssignment.rosterTitle}`}
                </AppText>
              ) : null}
            </View>
          ) : null}

          <AppCard style={styles.cardSurface}>
            <AppCalendar
              key={`my-roster-cal-${selectedDate || 'empty'}`}
              initialDate={calendarInitialDate}
              events={calendarEvents}
              selectedDate={selectedDate}
              onDateSelect={dateStr => onSelectDate(dateStr)}
              legend={[{ label: 'Assigned Shift', color: 'info' }]}
              testID="my-roster-calendar"
            />
          </AppCard>

          <View style={styles.selectedDateBox}>
            <View style={styles.rowBetweenWrap}>
              <AppText variant="body" weight="bold">
                Shifts on {formatDisplayDate(selectedDate)}
              </AppText>
              <AppBadge
                label={`${selectedDayAssignments.length} shift${selectedDayAssignments.length === 1 ? '' : 's'}`}
                variant="neutral"
              />
            </View>

            {selectedDayAssignments.length === 0 ? (
              <AppText variant="bodySmall" color="textSecondary">
                No published duty scheduled on this date.
              </AppText>
            ) : (
              <View style={styles.listStack}>
                {selectedDayAssignments.map((ass, idx) => (
                  <AppCard
                    key={ass.id || ass._id || `shift-${idx}`}
                    style={styles.cardSurface}
                    testID={`my-roster-shift-${idx}`}
                  >
                    <View style={styles.sectionBody}>
                      <View style={styles.rowBetweenWrap}>
                        <AppText variant="body" weight="bold">
                          {ass.shiftTitle}
                        </AppText>
                        {ass.isOverride ? (
                          <AppBadge label="Override" variant="warning" />
                        ) : null}
                      </View>
                      <View style={styles.rowStartCenter}>
                        <AppIcon
                          icon={MapPin}
                          size="sm"
                          color={colors.textSecondary}
                        />
                        <AppText variant="bodySmall" color="textSecondary">
                          {ass.dutyArea}
                        </AppText>
                      </View>
                      <View style={styles.rowStartCenter}>
                        <AppIcon
                          icon={Clock}
                          size="sm"
                          color={colors.textSecondary}
                        />
                        <AppText variant="bodySmall" color="textSecondary">
                          {formatTime12h(ass.startTime)} –{' '}
                          {formatTime12h(ass.endTime)}
                        </AppText>
                      </View>
                      {ass.notes ? (
                        <AppText variant="caption" color="textSecondary">
                          {`Note: ${ass.notes}`}
                        </AppText>
                      ) : null}
                    </View>
                  </AppCard>
                ))}
              </View>
            )}
          </View>

          <AppCard style={[styles.cardSurface, styles.sectionBody]}>
            <View style={styles.rowBetweenWrap}>
              <AppText variant="body" weight="bold">
                Shift Schedule List
              </AppText>
              <View style={styles.subTabsRow}>
                {(
                  [
                    { key: 'upcoming', label: 'Upcoming' },
                    { key: 'past', label: 'Past' },
                    { key: 'all', label: 'All' },
                  ] as const
                ).map(item => (
                  <AppButton
                    key={item.key}
                    title={item.label}
                    variant={listFilter === item.key ? 'primary' : 'outline'}
                    size="small"
                    onPress={() => setListFilter(item.key)}
                    testID={`my-roster-filter-${item.key}`}
                  />
                ))}
              </View>
            </View>
            {filteredScheduleList.length === 0 ? (
              <AppText variant="caption" color="textSecondary">
                No shifts in this view.
              </AppText>
            ) : (
              <View style={styles.listStack}>
                {filteredScheduleList.slice(0, 15).map((ass, idx) => {
                  const dateKey = getRosterDateKey(ass.date);
                  return (
                    <AppCard
                      key={`sched-${ass.id || ass._id || idx}`}
                      onPress={() => onSelectDate(dateKey)}
                      style={styles.cardSurface}
                    >
                      <View style={styles.rowBetweenWrap}>
                        <View style={styles.flexText}>
                          <AppText variant="bodySmall" weight="bold">
                            {`${formatDisplayDate(dateKey)} • ${ass.shiftTitle}`}
                          </AppText>
                          <AppText variant="caption" color="textSecondary">
                            {`${ass.dutyArea} (${formatTime12h(ass.startTime)} – ${formatTime12h(ass.endTime)})`}
                          </AppText>
                        </View>
                        {ass.isOverride ? (
                          <AppBadge label="Override" variant="warning" />
                        ) : null}
                      </View>
                    </AppCard>
                  );
                })}
              </View>
            )}
          </AppCard>
        </View>
      )}
    </View>
  );
}
