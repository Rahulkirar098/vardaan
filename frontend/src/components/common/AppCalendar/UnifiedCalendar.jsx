import { Box, Button, ButtonBase, IconButton, Paper, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import { ChevronLeftRounded, ChevronRightRounded, TodayRounded } from '@mui/icons-material';
import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import MonthView from './MonthView';
import WeekView from './WeekView';
import DayView from './DayView';
import {
  formatDayFull,
  formatMonthYear,
  formatWeekRange,
  getTodayString,
  toDateString,
} from './calendar.utils';
import { parseCalendarDateStr, parseLocalDateStr } from '../../../utils/date';
import { colors, radius, shadows } from '../../../theme';

/**
 * UnifiedCalendar Component
 * Reusable calendar foundation supporting Month, Week, and Day views.
 */
const UnifiedCalendar = ({
  events = [],
  initialDate = new Date(),
  initialView = 'month',
  selectedDate: controlledSelectedDate,
  onDateSelect: controlledOnDateSelect,
  view: controlledView,
  onViewChange: controlledOnViewChange,
  onMonthChange,
  renderCellContent,
  renderEventItem,
  showTodayButton = true,
  legend,
  sx = {},
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Internal state when uncontrolled
  const [internalDate, setInternalDate] = useState(() => {
    if (!initialDate) return new Date();
    const parsed =
      typeof initialDate === 'string' ? parseLocalDateStr(initialDate) : new Date(initialDate);
    return parsed && !Number.isNaN(parsed.getTime()) ? parsed : new Date();
  });
  const [prevControlledDate, setPrevControlledDate] = useState(controlledSelectedDate);
  const [internalView, setInternalView] = useState(initialView || 'month');
  const [internalSelectedDateStr, setInternalSelectedDateStr] = useState(() => getTodayString());

  if (controlledSelectedDate !== prevControlledDate) {
    setPrevControlledDate(controlledSelectedDate);
    if (controlledSelectedDate) {
      const parsed = parseLocalDateStr(controlledSelectedDate);
      if (parsed && !isNaN(parsed.getTime())) {
        setInternalDate(parsed);
      }
    }
  }

  const activeView = controlledView || internalView;
  const setView = controlledOnViewChange || setInternalView;

  const currentDate = internalDate;
  const selectedDateStr = controlledSelectedDate ? toDateString(controlledSelectedDate) : internalSelectedDateStr;
  const lastReportedMonthRef = useRef({
    year: currentDate.getFullYear(),
    month: currentDate.getMonth() + 1,
  });

  useEffect(() => {
    const nextYear = currentDate.getFullYear();
    const nextMonth = currentDate.getMonth() + 1;
    if (
      lastReportedMonthRef.current.year !== nextYear ||
      lastReportedMonthRef.current.month !== nextMonth
    ) {
      lastReportedMonthRef.current = { year: nextYear, month: nextMonth };
      onMonthChange?.(nextYear, nextMonth);
    }
  }, [currentDate, onMonthChange]);

  // Map events to date strings (YYYY-MM-DD)
  const eventsByDate = useMemo(() => {
    const map = {};
    if (!Array.isArray(events)) return map;

    events.forEach((item) => {
      if (String(item.status || '').toLowerCase() === 'cancelled') return;

      const rawStart = item.startDate || item.date;
      const rawEnd = item.endDate || rawStart;
      const isUtcDayBound = (val) =>
        typeof val === 'string' &&
        (/^\d{4}-\d{2}-\d{2}$/.test(val.trim()) ||
          /T(00:00:00(?:\.000)?|23:59:59(?:\.999)?)Z$/i.test(val.trim()));

      const start = rawStart
        ? isUtcDayBound(rawStart)
          ? parseCalendarDateStr(rawStart)
          : parseLocalDateStr(rawStart)
        : null;
      const end = rawEnd
        ? isUtcDayBound(rawEnd)
          ? parseCalendarDateStr(rawEnd)
          : parseLocalDateStr(rawEnd)
        : start;

      if (!start || isNaN(start.getTime())) return;

      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const endDay = end && !isNaN(end.getTime()) ? new Date(end.getFullYear(), end.getMonth(), end.getDate()) : cur;

      while (cur <= endDay) {
        const key = toDateString(cur);
        if (!map[key]) map[key] = [];
        map[key].push(item);
        cur.setDate(cur.getDate() + 1);
      }
    });

    return map;
  }, [events]);

  // Navigation handlers
  const handlePrev = useCallback(() => {
    const next = new Date(currentDate);
    if (activeView === 'month') {
      next.setMonth(next.getMonth() - 1);
    } else if (activeView === 'week') {
      next.setDate(next.getDate() - 7);
    } else {
      next.setDate(next.getDate() - 1);
      const nextStr = toDateString(next);
      setInternalSelectedDateStr(nextStr);
      controlledOnDateSelect?.(nextStr, next);
    }
    setInternalDate(next);
  }, [activeView, controlledOnDateSelect, currentDate]);

  const handleNext = useCallback(() => {
    const next = new Date(currentDate);
    if (activeView === 'month') {
      next.setMonth(next.getMonth() + 1);
    } else if (activeView === 'week') {
      next.setDate(next.getDate() + 7);
    } else {
      next.setDate(next.getDate() + 1);
      const nextStr = toDateString(next);
      setInternalSelectedDateStr(nextStr);
      controlledOnDateSelect?.(nextStr, next);
    }
    setInternalDate(next);
  }, [activeView, controlledOnDateSelect, currentDate]);

  const handleToday = useCallback(() => {
    const today = new Date();
    setInternalDate(today);
    const todayStr = getTodayString();
    setInternalSelectedDateStr(todayStr);
    if (controlledOnDateSelect) {
      controlledOnDateSelect(todayStr, today);
    }
  }, [controlledOnDateSelect]);

  const handleDateSelect = useCallback(
    (dateStr, dateObj) => {
      setInternalSelectedDateStr(dateStr);
      setInternalDate(dateObj);
      if (controlledOnDateSelect) {
        controlledOnDateSelect(dateStr, dateObj);
      }
    },
    [controlledOnDateSelect]
  );

  // Dynamic Header Title
  const headerTitle = useMemo(() => {
    if (activeView === 'month') return formatMonthYear(currentDate);
    if (activeView === 'week') return formatWeekRange(currentDate);
    return formatDayFull(currentDate);
  }, [activeView, currentDate]);

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 1.75, sm: 2.75 },
        borderRadius: `${radius.lg}px`,
        backgroundColor: colors.surface,
        border: `1px solid ${colors.border}`,
        boxShadow: shadows.sm,
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        ...sx,
      }}
    >
      {/* ─── Main Calendar Header ─────────────────────────────────────── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          mb: { xs: 2, sm: 2.75 },
          width: '100%',
          minWidth: 0,
        }}
      >
        {/* Left: Previous Button + Prominent Month/Date Title */}
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0, flexShrink: 1 }}>
          <IconButton
            onClick={handlePrev}
            aria-label={
              activeView === 'month' ? 'Previous Month' : activeView === 'week' ? 'Previous Week' : 'Previous Day'
            }
            size="small"
            sx={{
              width: 36,
              height: 36,
              border: `1px solid ${colors.border}`,
              borderRadius: `${radius.sm}px`,
              color: colors.textPrimary,
              backgroundColor: colors.surface,
              transition: 'all 150ms ease',
              flexShrink: 0,
              '&:hover': {
                borderColor: colors.primary,
                backgroundColor: colors.surfaceGreen,
              },
            }}
          >
            <ChevronLeftRounded fontSize="small" />
          </IconButton>

          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontSize: { xs: '1.05rem', sm: '1.25rem' },
              color: colors.textPrimary,
              letterSpacing: '-0.02em',
              userSelect: 'none',
              minWidth: 0,
            }}
            noWrap
          >
            {headerTitle}
          </Typography>

          {showTodayButton && !isMobile && (
            <Button
              size="small"
              variant="outlined"
              startIcon={<TodayRounded sx={{ fontSize: '1rem !important' }} />}
              onClick={handleToday}
              sx={{
                ml: 1,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.875rem',
                borderRadius: `${radius.sm}px`,
                borderColor: colors.border,
                color: colors.textSecondary,
                py: 0.5,
                px: 1.25,
                flexShrink: 0,
                '&:hover': { borderColor: colors.primary, backgroundColor: colors.primaryLight },
              }}
            >
              Today
            </Button>
          )}
        </Stack>

        {/* Right: View Controls (Day / Week / Month) + Next Button */}
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ flexShrink: 0 }}>
          {/* Segmented View Controls: Day | Week | Month */}
          <Box
            sx={{
              display: 'inline-flex',
              p: '3px',
              borderRadius: `${radius.md}px`,
              backgroundColor: colors.background,
              border: `1px solid ${colors.border}`,
            }}
          >
            {[
              { id: 'day', label: 'Day' },
              { id: 'week', label: 'Week' },
              { id: 'month', label: 'Month' },
            ].map((v) => {
              const isActive = activeView === v.id;
              return (
                <ButtonBase
                  key={v.id}
                  onClick={() => setView(v.id)}
                  aria-label={`${v.label} view`}
                  sx={{
                    px: { xs: 1.25, sm: 1.75 },
                    py: 0.6,
                    borderRadius: `${radius.sm}px`,
                    backgroundColor: isActive ? colors.primary : 'transparent',
                    color: isActive ? colors.white : colors.textSecondary,
                    fontWeight: isActive ? 700 : 600,
                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                    transition: 'all 150ms ease',
                    boxShadow: isActive ? shadows.sm : 'none',
                    '&:hover': {
                      color: isActive ? colors.white : colors.textPrimary,
                    },
                  }}
                >
                  {v.label}
                </ButtonBase>
              );
            })}
          </Box>

          <IconButton
            onClick={handleNext}
            aria-label={
              activeView === 'month' ? 'Next Month' : activeView === 'week' ? 'Next Week' : 'Next Day'
            }
            size="small"
            sx={{
              width: 36,
              height: 36,
              border: `1px solid ${colors.border}`,
              borderRadius: `${radius.sm}px`,
              color: colors.textPrimary,
              backgroundColor: colors.surface,
              transition: 'all 150ms ease',
              flexShrink: 0,
              '&:hover': {
                borderColor: colors.primary,
                backgroundColor: colors.surfaceGreen,
              },
            }}
          >
            <ChevronRightRounded fontSize="small" />
          </IconButton>
        </Stack>
      </Box>

      {/* ─── Active Calendar View Body ───────────────────────────────── */}
      <Box sx={{ flexGrow: 1, width: '100%', minWidth: 0 }}>
        {activeView === 'month' && (
          <MonthView
            currentDate={currentDate}
            selectedDateStr={selectedDateStr}
            onDateSelect={handleDateSelect}
            eventsByDate={eventsByDate}
            renderCellContent={renderCellContent}
          />
        )}

        {activeView === 'week' && (
          <WeekView
            currentDate={currentDate}
            selectedDateStr={selectedDateStr}
            onDateSelect={handleDateSelect}
            eventsByDate={eventsByDate}
            renderEventItem={renderEventItem}
          />
        )}

        {activeView === 'day' && (
          <DayView
            currentDate={currentDate}
            selectedDateStr={selectedDateStr}
            eventsByDate={eventsByDate}
            renderEventItem={renderEventItem}
          />
        )}
      </Box>

      {/* ─── Optional Custom Legend / Status Footer ─────────────────── */}
      {legend && (
        <Box sx={{ mt: 2.5, pt: 2, borderTop: `1px solid ${colors.borderSoft}`, width: '100%', minWidth: 0 }}>
          {legend}
        </Box>
      )}
    </Paper>
  );
};

export default UnifiedCalendar;
