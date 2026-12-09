import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Calendar, X } from 'lucide-react-native';
import { colors } from '../../../theme';
import { AppButton } from '../AppButton';
import { AppDatePicker } from '../AppDatePicker';
import { AppIcon } from '../AppIcon';
import { AppModal } from '../AppModal';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppDateRange, AppDateRangePickerProps } from './types';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function defaultFormatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

function toDayNumber(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

export function AppDateRangePicker({
  label,
  value,
  onChange,
  minimumDate,
  maximumDate,
  formatDate = defaultFormatDate,
  placeholder = 'Select date range',
  startLabel = 'Start Date',
  endLabel = 'End Date',
  disabled = false,
  required = false,
  clearable = true,
  error,
  helperText,
  accessibilityLabel,
  style,
  testID,
}: AppDateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftStart, setDraftStart] = useState<Date | null>(
    value?.startDate ?? null,
  );
  const [draftEnd, setDraftEnd] = useState<Date | null>(value?.endDate ?? null);

  const hasError = Boolean(error);
  const hasSelection = Boolean(value?.startDate && value?.endDate);

  const rangeValidationError = useMemo(() => {
    if (!draftStart || !draftEnd) {
      return undefined;
    }
    if (toDayNumber(draftEnd) < toDayNumber(draftStart)) {
      return 'End date cannot be earlier than start date.';
    }
    return undefined;
  }, [draftEnd, draftStart]);

  const canConfirm =
    Boolean(draftStart) && Boolean(draftEnd) && !rangeValidationError;

  const displayText = useMemo(() => {
    if (value?.startDate && value?.endDate) {
      return `${formatDate(value.startDate)} – ${formatDate(value.endDate)}`;
    }
    if (value?.startDate) {
      return `${formatDate(value.startDate)} – ${placeholder}`;
    }
    return placeholder;
  }, [formatDate, placeholder, value]);

  const openModal = () => {
    if (disabled) {
      return;
    }
    setDraftStart(value?.startDate ?? null);
    setDraftEnd(value?.endDate ?? null);
    setIsOpen(true);
  };

  const handleCancel = () => {
    setDraftStart(value?.startDate ?? null);
    setDraftEnd(value?.endDate ?? null);
    setIsOpen(false);
  };

  const handleConfirm = () => {
    if (!canConfirm || !draftStart || !draftEnd) {
      return;
    }
    const nextRange: AppDateRange = {
      startDate: draftStart,
      endDate: draftEnd,
    };
    onChange(nextRange);
    setIsOpen(false);
  };

  const handleClear = () => {
    if (disabled) {
      return;
    }
    onChange(null);
  };

  return (
    <View style={[styles.wrapper, style]}>
      {label ? (
        <AppText
          variant="label"
          color={hasError ? 'error' : disabled ? 'textDisabled' : 'textPrimary'}
          style={styles.label}
        >
          {label}
          {required ? (
            <AppText variant="label" color="error">
              {' *'}
            </AppText>
          ) : null}
        </AppText>
      ) : null}

      <Pressable
        accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: isOpen }}
        disabled={disabled}
        onPress={openModal}
        style={({ pressed }) => [
          styles.trigger,
          hasError ? styles.triggerError : undefined,
          disabled ? styles.triggerDisabled : undefined,
          pressed && !disabled ? styles.triggerPressed : undefined,
        ]}
        testID={testID}
      >
        <AppText
          variant="body"
          color={
            disabled
              ? 'textDisabled'
              : hasSelection
                ? 'textPrimary'
                : 'textDisabled'
          }
          numberOfLines={1}
          style={styles.triggerText}
        >
          {displayText}
        </AppText>

        <View style={styles.triggerActions}>
          {clearable && hasSelection && !disabled ? (
            <Pressable
              accessibilityLabel="Clear date range"
              accessibilityRole="button"
              hitSlop={8}
              onPress={handleClear}
              testID={testID ? `${testID}-clear` : undefined}
            >
              <AppIcon icon={X} size="sm" color={colors.textSecondary} />
            </Pressable>
          ) : null}

          <AppIcon
            icon={Calendar}
            size="md"
            color={disabled ? colors.textDisabled : colors.textSecondary}
          />
        </View>
      </Pressable>

      {error ? (
        <AppText
          accessibilityRole="alert"
          variant="caption"
          color="error"
          style={styles.feedbackText}
        >
          {error}
        </AppText>
      ) : helperText ? (
        <AppText
          variant="caption"
          color="textSecondary"
          style={styles.feedbackText}
        >
          {helperText}
        </AppText>
      ) : null}

      <AppModal
        visible={isOpen}
        onClose={handleCancel}
        title={label ?? 'Select Date Range'}
        size="medium"
        footer={
          <View style={styles.modalFooter}>
            <AppButton
              title="Cancel"
              variant="outline"
              size="small"
              onPress={handleCancel}
              style={styles.footerButton}
              testID={testID ? `${testID}-cancel` : undefined}
            />
            <AppButton
              title="Confirm"
              size="small"
              disabled={!canConfirm}
              onPress={handleConfirm}
              style={styles.footerButton}
              testID={testID ? `${testID}-confirm` : undefined}
            />
          </View>
        }
        testID={testID ? `${testID}-modal` : undefined}
      >
        <View style={styles.modalFields}>
          <AppDatePicker
            label={startLabel}
            value={draftStart}
            onChange={setDraftStart}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            placeholder="Select start date"
            testID={testID ? `${testID}-start` : undefined}
          />

          <AppDatePicker
            label={endLabel}
            value={draftEnd}
            onChange={setDraftEnd}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            placeholder="Select end date"
            error={rangeValidationError}
            testID={testID ? `${testID}-end` : undefined}
          />
        </View>
      </AppModal>
    </View>
  );
}

export type { AppDateRange, AppDateRangePickerProps } from './types';
export default AppDateRangePicker;
