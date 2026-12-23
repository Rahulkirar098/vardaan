import React from 'react';
import { View } from 'react-native';
import { CalendarDays, RotateCcw } from 'lucide-react-native';
import {
  AppButton,
  AppCard,
  AppIcon,
  AppSelect,
  AppText,
  type AppSelectOption,
} from '../../../../components/common';
import { colors } from '../../../../theme';
import { MONTHS_LONG } from '../../../../utils';
import styles from '../styles';

const MONTH_OPTIONS: AppSelectOption[] = MONTHS_LONG.map((label, idx) => ({
  label,
  value: String(idx + 1),
}));

export interface MonthYearFilterBarProps {
  selectedMonth: number;
  selectedYear: number;
  monthLabel: string;
  isCurrentMonth: boolean;
  onChangeMonth: (nextMonth: number) => void;
  onChangeYear: (nextYear: number) => void;
  onResetCurrentMonth: () => void;
}

export function MonthYearFilterBar({
  selectedMonth,
  selectedYear,
  monthLabel,
  isCurrentMonth,
  onChangeMonth,
  onChangeYear,
  onResetCurrentMonth,
}: MonthYearFilterBarProps) {
  const yearOptions = React.useMemo<AppSelectOption[]>(() => {
    const curYear = new Date().getFullYear();
    const years = [curYear - 2, curYear - 1, curYear, curYear + 1];
    if (!years.includes(selectedYear)) {
      years.push(selectedYear);
    }
    return years
      .sort((a, b) => b - a)
      .map(y => ({ label: String(y), value: String(y) }));
  }, [selectedYear]);

  return (
    <AppCard
      padding="lg"
      radius="xl"
      style={styles.cardSurface}
      testID="overview-month-filter-bar"
      variant="elevated"
    >
      <View style={styles.sectionBody}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardTitleGroup}>
            <AppIcon color={colors.primary} icon={CalendarDays} size="sm" />
            <View style={styles.welcomeTextGroup}>
              <AppText color="primaryDark" variant="bodySmall" weight="bold">
                {`Dashboard Period: ${monthLabel}`}
              </AppText>
              <AppText color="textSecondary" variant="caption">
                Showing monthly metrics for selected month.
              </AppText>
            </View>
          </View>

          {!isCurrentMonth ? (
            <AppButton
              leftIcon={
                <AppIcon color={colors.primary} icon={RotateCcw} size="xs" />
              }
              onPress={onResetCurrentMonth}
              size="small"
              testID="overview-reset-current-month"
              title="Current Month"
              variant="outline"
            />
          ) : null}
        </View>

        <View style={styles.quickActionsRow}>
          <View style={styles.quickActionButton}>
            <AppSelect
              label="Month"
              onChange={val => {
                if (val) onChangeMonth(Number(val));
              }}
              options={MONTH_OPTIONS}
              testID="overview-month-select"
              value={String(selectedMonth)}
            />
          </View>
          <View style={styles.quickActionButton}>
            <AppSelect
              label="Year"
              onChange={val => {
                if (val) onChangeYear(Number(val));
              }}
              options={yearOptions}
              testID="overview-year-select"
              value={String(selectedYear)}
            />
          </View>
        </View>
      </View>
    </AppCard>
  );
}
