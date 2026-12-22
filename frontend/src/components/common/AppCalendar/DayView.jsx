import { Box, Stack, Typography } from '@mui/material';
import { EventNoteRounded, ScheduleRounded } from '@mui/icons-material';
import { formatDayFull } from './calendar.utils';
import { colors, radius } from '../../../theme';
import { calendarStyles } from './styles';

const DayView = ({
  currentDate,
  selectedDateStr,
  eventsByDate = {},
  renderEventItem,
}) => {
  const activeDate = currentDate || new Date();
  const dateKey = selectedDateStr;
  const dayEvents = eventsByDate[dateKey] || [];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0, minHeight: 380 }}>
      {/* Day Header Banner */}
      <Box sx={calendarStyles.dayBanner}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
          <EventNoteRounded sx={{ color: colors.primary, flexShrink: 0 }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: colors.textPrimary, lineHeight: 1.2 }} noWrap>
              {formatDayFull(activeDate)}
            </Typography>
            <Typography variant="caption" sx={{ color: colors.textSecondary, fontWeight: 500 }} noWrap>
              {dayEvents.length === 0
                ? 'No scheduled events or requests for this day.'
                : `${dayEvents.length} event${dayEvents.length === 1 ? '' : 's'} recorded.`}
            </Typography>
          </Box>
        </Stack>
      </Box>

      {/* Events / Timeline List */}
      <Box sx={{ flexGrow: 1, width: '100%', minWidth: 0 }}>
        {dayEvents.length === 0 ? (
          <Box sx={calendarStyles.emptyDayBox}>
            <ScheduleRounded sx={{ fontSize: 44, color: colors.textDisabled, mb: 1 }} />
            <Typography variant="body2" sx={{ fontWeight: 600, color: colors.textSecondary }}>
              No entries or requests for this date
            </Typography>
            <Typography variant="caption" sx={{ color: colors.textDisabled, mt: 0.5 }}>
              Records for this date will appear here when available.
            </Typography>
          </Box>
        ) : (
          <Stack spacing={1.5} sx={{ width: '100%', minWidth: 0 }}>
            {dayEvents.map((evt, idx) =>
              renderEventItem ? (
                renderEventItem(evt, idx)
              ) : (
                <Box key={evt._id || evt.id || idx} sx={calendarStyles.defaultEventCard}>
                  <Box sx={{ minWidth: 0, mr: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: colors.textPrimary }} noWrap>
                      {evt.appliedBy?.name || evt.title || 'Leave Event'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: colors.textSecondary }} noWrap>
                      {evt.leaveType || evt.subtitle || 'Scheduled Record'}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      px: 1.5,
                      py: 0.5,
                      borderRadius: `${radius.sm}px`,
                      backgroundColor:
                        evt.status === 'approved'
                          ? colors.successLight
                          : evt.status === 'rejected'
                          ? colors.errorLight
                          : colors.warningLight,
                      color:
                        evt.status === 'approved'
                          ? colors.success
                          : evt.status === 'rejected'
                          ? colors.error
                          : colors.warning,
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {evt.status || 'Active'}
                  </Box>
                </Box>
              )
            )}
          </Stack>
        )}
      </Box>
    </Box>
  );
};

export default DayView;
