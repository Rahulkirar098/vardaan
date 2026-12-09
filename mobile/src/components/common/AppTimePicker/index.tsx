import React from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { Clock } from 'lucide-react-native';
import { colors } from '../../../theme';
import { formatTime12h, pad2 } from '../../../utils';
import { AppButton } from '../AppButton';
import { AppIcon } from '../AppIcon';
import { AppText } from '../AppText';
import { styles } from './styles';
import type { AppTimePickerProps } from './types';

type TimePeriod = 'AM' | 'PM';

interface ParsedTime12h {
  hour12: number;
  minute: number;
  period: TimePeriod;
}

const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

function parseTime24h(value?: string | null): ParsedTime12h {
  if (typeof value === 'string' && value.includes(':')) {
    const [rawH, rawM = '0'] = value.trim().split(':');
    const parsedH = parseInt(rawH, 10);
    const parsedM = parseInt(rawM, 10);
    if (
      !Number.isNaN(parsedH) &&
      parsedH >= 0 &&
      parsedH <= 23 &&
      !Number.isNaN(parsedM) &&
      parsedM >= 0 &&
      parsedM <= 59
    ) {
      const period: TimePeriod = parsedH >= 12 ? 'PM' : 'AM';
      const hour12 = parsedH % 12 || 12;
      return { hour12, minute: parsedM, period };
    }
  }
  return { hour12: 9, minute: 0, period: 'AM' };
}

function toTime24h({ hour12, minute, period }: ParsedTime12h): string {
  let hour24 = hour12 % 12;
  if (period === 'PM') {
    hour24 += 12;
  }
  return `${pad2(hour24)}:${pad2(minute)}`;
}

export function AppTimePicker({
  label,
  value,
  onChange,
  placeholder = 'Select time',
  disabled = false,
  required = false,
  clearable = true,
  error,
  helperText,
  minuteStep = 1,
  testID,
  style,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  ...accessibilityProps
}: AppTimePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<ParsedTime12h>(() =>
    parseTime24h(value),
  );

  const step = Math.max(1, Math.min(30, Math.floor(minuteStep)));
  const minutesList = React.useMemo(() => {
    const list: number[] = [];
    for (let m = 0; m < 60; m += step) {
      list.push(m);
    }
    return list;
  }, [step]);

  const hasError = Boolean(error);
  const resolvedHint = accessibilityHint ?? (error || helperText);
  const formattedDisplay = value ? formatTime12h(value) : '';

  const openModal = () => {
    if (disabled) return;
    setDraft(parseTime24h(value));
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleClear = () => {
    onChange(null);
    setIsOpen(false);
  };

  const handleConfirm = () => {
    onChange(toTime24h(draft));
    setIsOpen(false);
  };

  const draftPreview = `${pad2(draft.hour12)}:${pad2(draft.minute)} ${draft.period}`;

  return (
    <View style={[styles.wrapper, style]}>
      {label ? (
        <AppText
          color={hasError ? 'error' : disabled ? 'textDisabled' : 'textPrimary'}
          style={styles.label}
          variant="label"
        >
          {label}
          {required ? (
            <AppText color="error" variant="label">
              {' *'}
            </AppText>
          ) : null}
        </AppText>
      ) : null}

      <Pressable
        accessibilityHint={resolvedHint}
        accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
        accessibilityRole="button"
        accessibilityState={{
          ...accessibilityState,
          disabled,
          expanded: isOpen,
        }}
        disabled={disabled}
        onPress={disabled ? undefined : openModal}
        style={({ pressed }) => [
          styles.trigger,
          hasError && styles.triggerError,
          disabled && styles.triggerDisabled,
          pressed && !disabled && styles.triggerPressed,
        ]}
        testID={testID}
        {...accessibilityProps}
      >
        <AppText
          color={
            disabled
              ? 'textDisabled'
              : formattedDisplay
                ? 'textPrimary'
                : 'textDisabled'
          }
          numberOfLines={1}
          style={styles.triggerText}
          variant="body"
        >
          {formattedDisplay || placeholder}
        </AppText>
        <AppIcon
          color={disabled ? colors.textDisabled : colors.textSecondary}
          icon={Clock}
          size="md"
        />
      </Pressable>

      {error ? (
        <AppText
          accessibilityRole="alert"
          color="error"
          style={styles.feedbackText}
          variant="caption"
        >
          {error}
        </AppText>
      ) : helperText ? (
        <AppText
          color="textSecondary"
          style={styles.feedbackText}
          variant="caption"
        >
          {helperText}
        </AppText>
      ) : null}

      <Modal
        animationType="fade"
        onRequestClose={handleClose}
        testID={testID ? `${testID}-modal` : 'time-picker-modal'}
        transparent
        visible={isOpen}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityLabel="Close time picker"
            onPress={handleClose}
            style={styles.modalBackdrop}
          />

          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <AppText color="primaryDark" variant="h3" weight="bold">
                {label ?? 'Select Time'}
              </AppText>
            </View>

            <View style={styles.previewPill}>
              <AppText color="primaryDark" variant="h3" weight="bold">
                {draftPreview}
              </AppText>
            </View>

            <View style={styles.columnsRow}>
              <View style={styles.columnBox}>
                <AppText
                  color="textSecondary"
                  style={styles.columnHeader}
                  variant="caption"
                  weight="semibold"
                >
                  Hour
                </AppText>
                <ScrollView
                  contentContainerStyle={styles.scrollContent}
                  showsVerticalScrollIndicator={false}
                  style={styles.scrollColumn}
                >
                  {HOURS_12.map(hr => {
                    const isSelected = draft.hour12 === hr;
                    const hrText = pad2(hr);
                    return (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        key={hr}
                        onPress={() =>
                          setDraft(prev => ({ ...prev, hour12: hr }))
                        }
                        style={[
                          styles.optionButton,
                          isSelected && styles.optionButtonSelected,
                        ]}
                        testID={
                          testID
                            ? `${testID}-hour-${hrText}`
                            : `time-hour-${hrText}`
                        }
                      >
                        <AppText
                          color={isSelected ? 'white' : 'textPrimary'}
                          variant="body"
                          weight={isSelected ? 'bold' : 'medium'}
                        >
                          {hrText}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              <View style={styles.columnBox}>
                <AppText
                  color="textSecondary"
                  style={styles.columnHeader}
                  variant="caption"
                  weight="semibold"
                >
                  Min
                </AppText>
                <ScrollView
                  contentContainerStyle={styles.scrollContent}
                  showsVerticalScrollIndicator={false}
                  style={styles.scrollColumn}
                >
                  {minutesList.map(min => {
                    const isSelected = draft.minute === min;
                    const minText = pad2(min);
                    return (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        key={min}
                        onPress={() =>
                          setDraft(prev => ({ ...prev, minute: min }))
                        }
                        style={[
                          styles.optionButton,
                          isSelected && styles.optionButtonSelected,
                        ]}
                        testID={
                          testID
                            ? `${testID}-minute-${minText}`
                            : `time-minute-${minText}`
                        }
                      >
                        <AppText
                          color={isSelected ? 'white' : 'textPrimary'}
                          variant="body"
                          weight={isSelected ? 'bold' : 'medium'}
                        >
                          {minText}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              <View style={styles.columnBox}>
                <AppText
                  color="textSecondary"
                  style={styles.columnHeader}
                  variant="caption"
                  weight="semibold"
                >
                  AM / PM
                </AppText>
                <View style={styles.periodColumn}>
                  {(['AM', 'PM'] as const).map(periodOption => {
                    const isSelected = draft.period === periodOption;
                    return (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        key={periodOption}
                        onPress={() =>
                          setDraft(prev => ({ ...prev, period: periodOption }))
                        }
                        style={[
                          styles.optionButton,
                          isSelected && styles.optionButtonSelected,
                        ]}
                        testID={
                          testID
                            ? `${testID}-period-${periodOption}`
                            : `time-period-${periodOption}`
                        }
                      >
                        <AppText
                          color={isSelected ? 'white' : 'textPrimary'}
                          variant="body"
                          weight={isSelected ? 'bold' : 'medium'}
                        >
                          {periodOption}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>

            <View style={styles.footer}>
              {clearable && value ? (
                <AppButton
                  onPress={handleClear}
                  size="small"
                  testID={testID ? `${testID}-clear` : 'time-clear'}
                  title="Clear"
                  variant="text"
                />
              ) : null}
              <View style={styles.footerActions}>
                <AppButton
                  onPress={handleClose}
                  size="small"
                  testID={testID ? `${testID}-cancel` : 'time-cancel'}
                  title="Cancel"
                  variant="outline"
                />
                <AppButton
                  onPress={handleConfirm}
                  size="small"
                  testID={testID ? `${testID}-confirm` : 'time-confirm'}
                  title="Confirm"
                  variant="primary"
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export type { AppTimePickerProps } from './types';
export default AppTimePicker;
