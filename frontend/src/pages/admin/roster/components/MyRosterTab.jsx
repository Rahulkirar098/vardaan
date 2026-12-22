import {
  Box,
  Chip,
  CircularProgress,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { CalendarMonthRounded, ScheduleRounded } from '@mui/icons-material';
import { UnifiedCalendar } from '../../../../components/calendar';
import { EmptyState } from '../../../../components/common';
import { ErrorState } from '../../../../components/common';
import { GlassCard } from '../../../../components/common';
import { colors } from '../../../../theme/tokens';
import {
  formatDate,
  formatTime12h,
  parseLocalDateStr,
} from '../../../../utils/dateUtils';
import { getRosterDateKey, rosterStyles as sx } from '../style';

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
          <Typography variant="h6" sx={sx.sectionHeading}>
            Your duty schedule
          </Typography>
          <Typography variant="body2" sx={sx.sectionSubheading}>
            Upcoming and past duties in one calendar. Select a date to see your shifts.
          </Typography>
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
          <Stack
            alignItems="center"
            justifyContent="center"
            spacing={1.5}
            sx={{ minHeight: 240, color: colors.secondaryText }}
          >
            <CircularProgress size={30} />
            <Typography variant="body2">Loading your roster…</Typography>
          </Stack>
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
              <Typography
                variant="caption"
                sx={{
                  color: colors.status.info.text,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                }}
              >
                Next Duty
              </Typography>
              <Typography
                variant="h6"
                sx={{ ...sx.cardTitle, mt: 0.5 }}
              >
                {nextMyRosterAssignment.shiftTitle} · {nextMyRosterAssignment.dutyArea}
              </Typography>
              <Typography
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
              </Typography>
              {nextMyRosterAssignment.rosterTitle && (
                <Typography
                  variant="caption"
                  sx={{ color: colors.secondaryText, display: 'block', mt: 0.5 }}
                >
                  {nextMyRosterAssignment.rosterTitle}
                </Typography>
              )}
            </Paper>
          )}

          <Grid container spacing={2.5} alignItems="flex-start">
            <Grid xs={12} lg={7}>
              <GlassCard sx={sx.myRosterCard}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  spacing={0.5}
                  sx={{ mb: 2 }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: colors.foreground }}>
                    {myRosterSelectedDate
                      ? formatDate(myRosterSelectedDate, {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : 'Selected day'}
                  </Typography>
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
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: colors.foreground }}>
                              {assignment.shiftTitle}
                            </Typography>
                            <Typography variant="body2" sx={{ color: colors.secondaryText }}>
                              {assignment.dutyArea}
                            </Typography>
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
                          <Typography
                            variant="caption"
                            sx={{ color: colors.secondaryText, display: 'block', mt: 1 }}
                          >
                            {assignment.rosterTitle}
                          </Typography>
                        )}
                        {assignment.notes && (
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            {assignment.notes}
                          </Typography>
                        )}
                      </Paper>
                    ))}
                  </Stack>
                )}
              </GlassCard>
            </Grid>
            <Grid xs={12} lg={5}>
              <UnifiedCalendar
                key={`my-roster-cal-${myRosterCalendarEvents[0]?.startDate || 'empty'}`}
                events={myRosterCalendarEvents}
                initialDate={parseLocalDateStr(myRosterSelectedDate) || new Date()}
                selectedDate={myRosterSelectedDate}
                onDateSelect={(dateStr) => onSelectDate(dateStr)}
                initialView="month"
              />
            </Grid>
          </Grid>
        </Stack>
      )}
    </Box>
  );
}
