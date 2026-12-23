import { useMemo } from 'react';
import { Box, Paper, Stack } from '@mui/material';
import { CalendarMonthRounded } from '@mui/icons-material';
import { AppButton, AppSelect, AppText } from '../../../../components/common';
import { MONTHS_LONG } from '../../../../utils/date';
import { colors } from '../../../../theme/tokens';

const MONTH_OPTIONS = MONTHS_LONG.map((label, idx) => ({
  value: idx + 1,
  label,
}));

export function MonthYearFilterBar({
  selectedMonth,
  selectedYear,
  monthLabel,
  isCurrentMonth,
  onChangeMonth,
  onChangeYear,
  onResetCurrentMonth,
}) {
  const yearOptions = useMemo(() => {
    const curYear = new Date().getFullYear();
    const years = [curYear - 2, curYear - 1, curYear, curYear + 1];
    if (selectedYear && !years.includes(selectedYear)) {
      years.push(selectedYear);
    }
    return years
      .sort((a, b) => b - a)
      .map((y) => ({ value: y, label: String(y) }));
  }, [selectedYear]);

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        px: 2,
        borderRadius: '14px',
        backgroundColor: colors.card,
        borderColor: colors.border,
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'stretch', sm: 'center' },
        justifyContent: 'space-between',
        gap: 1.5,
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center">
        <CalendarMonthRounded sx={{ color: colors.primary, fontSize: 20 }} />
        <Box>
          <AppText variant="body2" sx={{ fontWeight: 700, color: colors.foreground }}>
            Dashboard Period: {monthLabel}
          </AppText>
          <AppText variant="caption" sx={{ color: colors.secondaryText }}>
            Showing monthly metrics and charts for the selected month.
          </AppText>
        </Box>
      </Stack>

      <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
        <AppSelect
          size="small"
          label="Month"
          value={selectedMonth}
          options={MONTH_OPTIONS}
          onChange={(e) => onChangeMonth(Number(e.target.value))}
          sx={{ width: { xs: '48%', sm: 145 } }}
        />
        <AppSelect
          size="small"
          label="Year"
          value={selectedYear}
          options={yearOptions}
          onChange={(e) => onChangeYear(Number(e.target.value))}
          sx={{ width: { xs: '48%', sm: 105 } }}
        />
        {!isCurrentMonth && onResetCurrentMonth ? (
          <AppButton variant="outlined" size="small" onClick={onResetCurrentMonth}>
            Current Month
          </AppButton>
        ) : null}
      </Stack>
    </Paper>
  );
}
