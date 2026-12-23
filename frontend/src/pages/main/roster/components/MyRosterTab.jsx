import { useMemo, useState } from 'react';
import {
  Box,
  Chip,
  Grid,
  Paper,
  Stack,
} from '@mui/material';
import { CalendarMonthRounded, ScheduleRounded } from '@mui/icons-material';

import { colors } from '../../../../theme/tokens';
import {
  formatDate,
  formatTime12h,
  getTodayDateStr,
  parseLocalDateStr,
} from '../../../../utils/date';
import { getRosterDateKey, rosterStyles as sx } from '../styles';
import {
  AppButton,
  AppLoader,
  AppText,
  EmptyState,
  ErrorState,
  GlassCard,
  UnifiedCalendar,
} from '../../../../components/common';

export function MyRosterTab({
  myRosterAssignments,
  myRosterCalendarEvents,
  myRosterSelectedDate,
  selectedMyRosterAssignments,
  nextMyRosterAssignment,
  myRosterLoading,
  myRosterError,
  onRetry,
  onSelectDate,
}) {
  const [viewFilter, setViewFilter] = useState('upcoming');
  const todayStr = getTodayDateStr();

  const filteredListAssignments = useMemo(() => {
    const list = (myRosterAssignments || []).filter((a) => {
      const dKey = getRosterDateKey(a.date);
      if (viewFilter === 'upcoming') return dKey >= todayStr;
      if (viewFilter === 'past') return dKey < todayStr;
      return true;
    });
    return viewFilter === 'past' ? [...list].reverse() : list;
  }, [myRosterAssignments, viewFilter, todayStr]);

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', md: 'center' }}
        spacing={2}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <AppText variant="h6" sx={sx.sectionHeading}>
            Your duty schedule
          </AppText>
          <AppText variant="body2" sx={sx.sectionSubheading}>
            Upcoming and past duties in one calendar. Select a date to see your shifts.
          </AppText>
        </Box>
        <Chip
          label={`${myRosterAssignments.length} total ${myRosterAssignments.length === 1 ? 'duty' : 'duties'}`}
          variant="outlined"
          sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}
        />
      </Stack>

      {myRosterError && (
        <ErrorState message={myRosterError} onRetry={onRetry} sx={{ mb: 2.5 }} />
      )}

      {myRosterLoading ? (
        <GlassCard sx={{ p: 4 }}>
          <AppLoader
            size={30}
            label="Loading your roster…"
            height="auto"
            py={0}
            sx={{ minHeight: 240 }}
          />
        </GlassCard>
      ) : myRosterError ? null : myRosterAssignments.length === 0 ? (
        <GlassCard sx={sx.emptyCard}>
          <EmptyState
            icon={CalendarMonthRounded}
            title="No published duties yet"
            description="Your upcoming and past shifts will appear here when published rosters assign duties to you."
          />
        </GlassCard>
      ) : (
        <Stack spacing={2.5}>
          {nextMyRosterAssignment && (
            <Paper variant="outlined" sx={sx.myRosterNextCard}>
              <AppText
                variant="caption"
                sx={{
                  color: colors.status.info.text,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                }}
              >
                Next Duty
              </AppText>
              <AppText
                variant="h6"
                sx={{ ...sx.cardTitle, mt: 0.5 }}
              >
                {nextMyRosterAssignment.shiftTitle} · {nextMyRosterAssignment.dutyArea}
              </AppText>
              <AppText
                variant="body2"
                sx={{ color: colors.secondaryText, mt: 0.5 }}
              >
                {formatDate(getRosterDateKey(nextMyRosterAssignment.date), {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}{' '}
                · {formatTime12h(nextMyRosterAssignment.startTime)} –{' '}
                {formatTime12h(nextMyRosterAssignment.endTime)}
              </AppText>
              {nextMyRosterAssignment.rosterTitle && (
                <AppText
                  variant="caption"
                  sx={{ color: colors.secondaryText, display: 'block', mt: 0.5 }}
                >
                  {nextMyRosterAssignment.rosterTitle}
                </AppText>
              )}
            </Paper>
          )}

          <Grid container spacing={2.5} alignItems="flex-start">
            <Grid size={{ xs: 12, lg: 7 }}>
              <GlassCard sx={sx.myRosterCard}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  spacing={0.5}
                  sx={{ mb: 2 }}
                >
                  <AppText variant="subtitle1" sx={{ fontWeight: 700, color: colors.foreground }}>
                    {myRosterSelectedDate
                      ? formatDate(myRosterSelectedDate, {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : 'Selected day'}
                  </AppText>
                  <Chip
                    size="small"
                    label={`${selectedMyRosterAssignments.length} ${selectedMyRosterAssignments.length === 1 ? 'duty' : 'duties'}`}
                    color={selectedMyRosterAssignments.length ? 'primary' : 'default'}
                    variant={selectedMyRosterAssignments.length ? 'filled' : 'outlined'}
                  />
                </Stack>

                {selectedMyRosterAssignments.length === 0 ? (
                  <EmptyState
                    icon={CalendarMonthRounded}
                    title="No duty on this date"
                    description="Choose a date with a marker on the calendar to see your assigned shifts."
                    sx={{ py: 4 }}
                  />
                ) : (
                  <Stack spacing={1.25}>
                    {selectedMyRosterAssignments.map((assignment) => (
                      <Paper
                        key={assignment.id || assignment._id}
                        variant="outlined"
                        sx={sx.myRosterItem}
                      >
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          justifyContent="space-between"
                          alignItems={{ xs: 'flex-start', sm: 'center' }}
                          spacing={1}
                        >
                          <Box>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <AppText variant="subtitle2" sx={{ fontWeight: 700, color: colors.foreground }}>
                                {assignment.shiftTitle}
                              </AppText>
                              {assignment.isOverride && (
                                <Chip label="Override" size="small" color="warning" sx={{ height: 20 }} />
                              )}
                            </Stack>
                            <AppText variant="body2" sx={{ color: colors.secondaryText }}>
                              {assignment.dutyArea}
                            </AppText>
                          </Box>
                          <Chip
                            icon={<ScheduleRounded fontSize="small" />}
                            label={`${formatTime12h(assignment.startTime)} – ${formatTime12h(assignment.endTime)}`}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        </Stack>
                        {assignment.rosterTitle && (
                          <AppText
                            variant="caption"
                            sx={{ color: colors.secondaryText, display: 'block', mt: 1 }}
                          >
                            {assignment.rosterTitle}
                          </AppText>
                        )}
                        {assignment.notes && (
                          <AppText variant="body2" sx={{ mt: 1 }}>
                            {assignment.notes}
                          </AppText>
                        )}
                      </Paper>
                    ))}
                  </Stack>
                )}
              </GlassCard>
            </Grid>
            <Grid size={{ xs: 12, lg: 5 }}>
              <UnifiedCalendar
                key={`my-roster-cal-${myRosterSelectedDate || 'empty'}`}
                events={myRosterCalendarEvents}
                initialDate={parseLocalDateStr(myRosterSelectedDate) || new Date()}
                selectedDate={myRosterSelectedDate}
                onDateSelect={(dateStr) => onSelectDate(dateStr)}
                initialView="month"
              />
            </Grid>
          </Grid>

          <GlassCard sx={sx.myRosterCard}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={1.5}
              sx={{ mb: 2 }}
            >
              <AppText variant="subtitle1" sx={{ fontWeight: 700, color: colors.foreground }}>
                Shift Schedule List
              </AppText>
              <Stack direction="row" spacing={1}>
                {[
                  { key: 'upcoming', label: 'Upcoming' },
                  { key: 'past', label: 'Past' },
                  { key: 'all', label: 'All' },
                ].map((opt) => (
                  <AppButton
                    key={opt.key}
                    size="small"
                    variant={viewFilter === opt.key ? 'primary' : 'outlined'}
                    onClick={() => setViewFilter(opt.key)}
                  >
                    {opt.label}
                  </AppButton>
                ))}
              </Stack>
            </Stack>

            {filteredListAssignments.length === 0 ? (
              <AppText variant="body2" sx={{ color: colors.secondaryText }}>
                No {viewFilter === 'all' ? '' : `${viewFilter} `}shifts found.
              </AppText>
            ) : (
              <Stack spacing={1}>
                {filteredListAssignments.map((ass) => {
                  const dateKey = getRosterDateKey(ass.date);
                  return (
                    <Paper
                      key={`list-${ass.id || ass._id}`}
                      variant="outlined"
                      onClick={() => onSelectDate(dateKey)}
                      sx={{
                        ...sx.myRosterItem,
                        cursor: 'pointer',
                        borderColor:
                          dateKey === myRosterSelectedDate
                            ? colors.primary
                            : colors.border,
                      }}
                    >
                      <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        justifyContent="space-between"
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        spacing={1}
                      >
                        <Box>
                          <AppText variant="body2" fontWeight={700}>
                            {formatDate(dateKey, {
                              weekday: 'short',
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}{' '}
                            • {ass.shiftTitle}
                          </AppText>
                          <AppText variant="caption" sx={{ color: colors.secondaryText }}>
                            {ass.dutyArea}
                            {ass.rosterTitle ? ` · ${ass.rosterTitle}` : ''}
                          </AppText>
                        </Box>
                        <Stack direction="row" spacing={1} alignItems="center">
                          {ass.isOverride && (
                            <Chip label="Override" size="small" color="warning" sx={{ height: 20 }} />
                          )}
                          <Chip
                            size="small"
                            variant="outlined"
                            color="primary"
                            label={`${formatTime12h(ass.startTime)} – ${formatTime12h(ass.endTime)}`}
                          />
                        </Stack>
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>
            )}
          </GlassCard>
        </Stack>
      )}
    </Box>
  );
}
