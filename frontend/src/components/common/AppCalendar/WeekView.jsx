import { Box, Stack, Typography } from '@mui/material';
import { useMemo } from 'react';
import { getTodayString, getWeekDays } from './calendar.utils';
import { colors, radius } from '../../../theme';

const WeekView = ({
  currentDate,
  selectedDateStr,
  onDateSelect,
  eventsByDate = {},
  renderEventItem,
}) => {
  const todayStr = useMemo(() => getTodayString(), []);
  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0 }}>
      {/* 7-Column Day Cards Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          gap: { xs: 0.5, sm: 1 },
          minHeight: 380,
          width: '100%',
          minWidth: 0,
        }}
      >
        {weekDays.map((day) => {
          const isSelected = day.dateStr === selectedDateStr;
          const isToday = day.dateStr === todayStr;
          const dayEvents = eventsByDate[day.dateStr] || [];

          return (
            <Box
              key={day.dateStr}
              onClick={() => onDateSelect?.(day.dateStr, day.date)}
              sx={{
                borderRadius: `${radius.md}px`,
                border: isSelected ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
                backgroundColor: isSelected ? colors.primaryLight : isToday ? colors.surfaceGreen : colors.surface,
                p: { xs: 0.75, sm: 1 },
                display: 'flex',
                flexDirection: 'column',
                transition: 'all 150ms ease',
                cursor: 'pointer',
                minHeight: { xs: 120, sm: 300 },
                minWidth: 0,
                width: '100%',
                boxSizing: 'border-box',
                overflow: 'hidden',
                '&:hover': {
                  borderColor: colors.primary,
                  backgroundColor: isSelected ? colors.primaryLight : colors.surfaceGreen,
                },
              }}
            >
              {/* Day Header */}
              <Box
                sx={{
                  pb: 0.75,
                  mb: 0.75,
                  borderBottom: `1px solid ${colors.borderSoft}`,
                  textAlign: 'center',
                  minWidth: 0,
                  width: '100%',
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: colors.textSecondary,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    fontSize: { xs: '0.62rem', sm: '0.7rem' },
                    display: 'block',
                  }}
                  noWrap
                >
                  {day.dayNameShort}
                </Typography>
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    backgroundColor: isToday ? colors.primary : 'transparent',
                    color: isToday ? colors.white : isSelected ? colors.primary : colors.textPrimary,
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    mt: 0.25,
                  }}
                >
                  {day.dayNum}
                </Box>
              </Box>

              {/* Event Cards Area for this Day */}
              <Box sx={{ flexGrow: 1, overflowY: 'auto', minWidth: 0, width: '100%' }}>
                {dayEvents.length === 0 ? (
                  <Box
                    sx={{
                      height: '100%',
                      minHeight: 60,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: 0.45,
                    }}
                  >
                    <Typography variant="caption" sx={{ color: colors.textDisabled, fontSize: '0.75rem' }}>
                      —
                    </Typography>
                  </Box>
                ) : (
                  <Stack spacing={0.5} sx={{ minWidth: 0, width: '100%' }}>
                    {dayEvents.map((evt, idx) =>
                      renderEventItem ? (
                        renderEventItem(evt, idx)
                      ) : (
                        <Box
                          key={evt._id || evt.id || idx}
                          sx={{
                            p: 0.5,
                            borderRadius: `${radius.xs}px`,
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
                            lineHeight: 1.2,
                            minWidth: 0,
                            width: '100%',
                            boxSizing: 'border-box',
                            overflow: 'hidden',
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 700, fontSize: '0.68rem', display: 'block' }}
                            noWrap
                          >
                            {evt.appliedBy?.name || evt.title || 'Leave'}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ fontSize: '0.62rem', opacity: 0.85, display: 'block' }}
                            noWrap
                          >
                            {evt.leaveType || evt.subtitle || evt.status}
                          </Typography>
                        </Box>
                      )
                    )}
                  </Stack>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default WeekView;
