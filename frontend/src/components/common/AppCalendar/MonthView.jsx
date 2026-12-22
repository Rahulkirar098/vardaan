import { Box, Stack, Tooltip, Typography } from '@mui/material';
import { useMemo } from 'react';
import { WEEKDAYS, getMonthGrid, getTodayString } from './calendar.utils';
import { colors, radius } from '../../../theme';

const MonthView = ({
  currentDate,
  selectedDateStr,
  onDateSelect,
  eventsByDate = {},
  renderCellContent,
}) => {
  const todayStr = useMemo(() => getTodayString(), []);
  const days = useMemo(() => getMonthGrid(currentDate), [currentDate]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0 }}>
      {/* 7-Column Weekday Headers */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          gap: { xs: 0.5, sm: 1 },
          mb: 1,
          textAlign: 'center',
          width: '100%',
          minWidth: 0,
        }}
      >
        {WEEKDAYS.map((d) => (
          <Box key={d.full} sx={{ py: 0.75, minWidth: 0 }}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: colors.textSecondary,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                fontSize: { xs: '0.65rem', sm: '0.75rem' },
                display: { xs: 'none', sm: 'block' },
              }}
            >
              {d.short}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: colors.textSecondary,
                fontSize: '0.75rem',
                display: { xs: 'block', sm: 'none' },
              }}
            >
              {d.letter}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* 7-Column Date Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          gap: { xs: 0.5, sm: 1 },
          flexGrow: 1,
          width: '100%',
          minWidth: 0,
        }}
      >
        {days.map((day) => {
          const isSelected = day.dateStr === selectedDateStr;
          const isToday = day.dateStr === todayStr;
          const dayEvents = eventsByDate[day.dateStr] || [];

          // Status indicators if present in events
          const hasApproved = dayEvents.some(
            (e) => String(e.status || '').toLowerCase() === 'approved',
          );
          const hasPending = dayEvents.some(
            (e) => String(e.status || '').toLowerCase() === 'pending',
          );
          const hasRejected = dayEvents.some(
            (e) => String(e.status || '').toLowerCase() === 'rejected',
          );

          let cellBg = day.isCurrentMonth ? colors.surface : colors.surfaceGreen;
          let cellBorder = colors.primaryLight;

          if (hasApproved) {
            cellBg = colors.successLight;
            cellBorder = colors.status.success.border;
          } else if (hasPending) {
            cellBg = colors.warningLight;
            cellBorder = colors.status.warning.border;
          } else if (hasRejected) {
            cellBg = colors.errorLight;
            cellBorder = colors.status.danger.border;
          }

          if (isSelected) {
            cellBg = colors.primaryLight;
            cellBorder = colors.primary;
          }

          return (
            <Box
              key={day.dateStr}
              role="button"
              tabIndex={0}
              aria-label={`${day.dateStr}${isToday ? ' (Today)' : ''}${isSelected ? ' (Selected)' : ''}`}
              onClick={() => onDateSelect?.(day.dateStr, day.date)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onDateSelect?.(day.dateStr, day.date);
                }
              }}
              sx={{
                minHeight: { xs: 56, sm: 76, md: 88 },
                p: { xs: 0.6, sm: 1 },
                borderRadius: `${radius.md}px`,
                cursor: 'pointer',
                border: isSelected ? `2px solid ${colors.primary}` : `1px solid ${cellBorder}`,
                backgroundColor: cellBg,
                opacity: day.isCurrentMonth ? 1 : 0.4,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 150ms ease',
                boxSizing: 'border-box',
                minWidth: 0,
                width: '100%',
                outline: 'none',
                '&:hover': {
                  backgroundColor: isSelected ? colors.primaryLight : colors.surfaceGreen,
                  borderColor: colors.primary,
                },
                '&:focus-visible': {
                  borderColor: colors.primary,
                },
              }}
            >
              {/* Date Header: Number + Today indicator */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: isToday || isSelected ? 700 : day.isCurrentMonth ? 600 : 400,
                    color: isSelected
                      ? colors.primary
                      : isToday
                      ? colors.primary
                      : day.isCurrentMonth
                      ? colors.textPrimary
                      : colors.textDisabled,
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    width: isToday ? 22 : 'auto',
                    height: isToday ? 22 : 'auto',
                    display: isToday ? 'flex' : 'inline',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: isToday ? '50%' : 'none',
                    backgroundColor: isToday ? colors.primaryLight : 'transparent',
                  }}
                >
                  {day.dayNum}
                </Typography>

                {isToday && !isSelected && (
                  <Box
                    sx={{
                      width: 5,
                      height: 5,
                      borderRadius: '50%',
                      backgroundColor: colors.primary,
                    }}
                  />
                )}
              </Box>

              {/* Event Area / Custom Renderer Slot */}
              {renderCellContent ? (
                renderCellContent(day, dayEvents)
              ) : (
                <Stack
                  direction="row"
                  spacing={0.5}
                  sx={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: 12,
                    pb: 0.25,
                  }}
                >
                  {hasApproved && (
                    <Tooltip title="Approved">
                      <Box sx={{ width: 6.5, height: 6.5, borderRadius: '50%', backgroundColor: colors.success }} />
                    </Tooltip>
                  )}
                  {hasPending && (
                    <Tooltip title="Pending">
                      <Box sx={{ width: 6.5, height: 6.5, borderRadius: '50%', backgroundColor: colors.warning }} />
                    </Tooltip>
                  )}
                  {hasRejected && (
                    <Tooltip title="Rejected">
                      <Box sx={{ width: 6.5, height: 6.5, borderRadius: '50%', backgroundColor: colors.error }} />
                    </Tooltip>
                  )}
                </Stack>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default MonthView;
